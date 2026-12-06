from django.db import transaction
from django.db.models import F
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, mixins, permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from core.utils import filter_datetime_range
from treasury.models import Expense
from treasury.serializers import ExpenseSerializer

from .models import Ingredient, KitchenTransfer, Purchase, StockAdjustment
from .serializers import (
    IngredientSerializer,
    KitchenTransferSerializer,
    PurchaseSerializer,
    StockAdjustmentSerializer,
)


class IsStoreKeeperOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.user.is_anonymous:
            return False
        if request.user.has_page_permission("inventory"):
            return True
        return view.action in ["list", "retrieve"] and request.user.has_page_permission(
            "production"
        )


class IngredientViewSet(viewsets.ModelViewSet):
    queryset = Ingredient.objects.all().order_by("name")
    serializer_class = IngredientSerializer
    permission_classes = [IsStoreKeeperOrAdmin]
    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    search_fields = ["name"]
    ordering_fields = [
        "name",
        "current_stock",
        "kitchen_stock",
        "average_cost_per_unit",
    ]
    ordering = ["name"]

    @action(detail=False, methods=["get"])
    def shopping_list(self, request):
        """
        Returns items where current_stock <= reorder_point.
        Also returns a formatted string for SMS/Telegram.
        """
        low_stock_items = Ingredient.objects.filter(
            current_stock__lte=F("reorder_point")
        )
        serializer = self.get_serializer(low_stock_items, many=True)

        # Create Shareable String
        message_lines = ["🛒 *Bakery Shopping List*"]
        for item in low_stock_items:
            shortfall = item.reorder_point - item.current_stock
            # Suggest buying at least double the shortfall or a round number
            to_buy = max(shortfall * 2, 10)  # Simple logic
            message_lines.append(f"- {item.name}: Need approx {to_buy:.0f} {item.unit}")

        share_text = "\n".join(message_lines)

        return Response({"items": serializer.data, "share_text": share_text})


class PurchaseViewSet(viewsets.ModelViewSet):
    queryset = Purchase.objects.select_related("ingredient", "purchaser").order_by(
        "-purchase_date"
    )
    serializer_class = PurchaseSerializer
    permission_classes = [IsStoreKeeperOrAdmin]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["ingredient", "is_price_anomaly"]

    def get_queryset(self):
        queryset = super().get_queryset()
        return filter_datetime_range(
            queryset,
            "purchase_date",
            self.request.query_params.get("start_date"),
            self.request.query_params.get("end_date"),
        )

    def perform_create(self, serializer):
        serializer.save(purchaser=self.request.user)

    @transaction.atomic
    def perform_destroy(self, instance):
        if instance.expense_id:
            expense = instance.expense
            serializer = ExpenseSerializer(
                expense,
                data={"status": Expense.STATUS_PENDING, "account": None},
                partial=True,
            )
            serializer.is_valid(raise_exception=True)
            serializer.save()
            instance.expense = None
            instance.save(update_fields=["expense"])
            expense.delete()
        instance.delete()


class StockAdjustmentViewSet(viewsets.ModelViewSet):
    queryset = StockAdjustment.objects.select_related("ingredient", "actor").order_by(
        "-timestamp"
    )
    serializer_class = StockAdjustmentSerializer
    permission_classes = [IsStoreKeeperOrAdmin]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["ingredient"]

    def get_queryset(self):
        queryset = super().get_queryset()
        return filter_datetime_range(
            queryset,
            "timestamp",
            self.request.query_params.get("start_date"),
            self.request.query_params.get("end_date"),
        )

    def perform_create(self, serializer):
        serializer.save(actor=self.request.user)


class KitchenTransferViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    queryset = KitchenTransfer.objects.select_related(
        "ingredient", "transferred_by"
    ).all()
    serializer_class = KitchenTransferSerializer
    permission_classes = [IsStoreKeeperOrAdmin]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["ingredient"]

    def perform_create(self, serializer):
        serializer.save(transferred_by=self.request.user)
