from datetime import datetime
from datetime import timezone as dt_timezone
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from inventory.models import Ingredient
from production.models import IngredientUsage, Product, ProductionRun
from sales.models import PaymentMethod, Sale, SaleItem, SalePayment


class ReportsViewsTest(TestCase):
    def setUp(self):
        self.admin = get_user_model().objects.create_user(
            username="admin_reports",
            password="password123",
            role="admin",
            full_name="Admin User",
        )
        self.client = APIClient()
        self.client.force_authenticate(self.admin)

        self.product = Product.objects.create(
            name="Croissant", selling_price="50.00", stock_quantity=10
        )
        self.ingredient = Ingredient.objects.create(
            name="Flour", unit="kg", current_stock=Decimal("20.000")
        )
        self.payment_method = PaymentMethod.objects.create(name="Cash")

        # 2026-12-04 22:30 UTC == 2026-12-05 01:30 Africa/Addis_Ababa (UTC+3)
        sale_dt = datetime(2026, 12, 4, 22, 30, tzinfo=dt_timezone.utc)
        self.sale = Sale.objects.create(
            cashier=self.admin,
            total_amount=Decimal("100.00"),
            payment_status=Sale.PAYMENT_STATUS_PAID,
        )
        Sale.objects.filter(pk=self.sale.pk).update(created_at=sale_dt)
        SaleItem.objects.create(
            sale=self.sale,
            product=self.product,
            quantity=2,
            unit_price=Decimal("50.00"),
            subtotal=Decimal("100.00"),
        )
        SalePayment.objects.create(
            sale=self.sale,
            method=self.payment_method,
            amount=Decimal("100.00"),
        )

        run_dt = datetime(2026, 12, 5, 6, 0, tzinfo=dt_timezone.utc)
        self.run = ProductionRun.objects.create(
            chef=self.admin,
            product=self.product,
            quantity_produced=Decimal("10.00"),
        )
        ProductionRun.objects.filter(pk=self.run.pk).update(date_produced=run_dt)
        IngredientUsage.objects.create(
            production_run=self.run,
            ingredient=self.ingredient,
            theoretical_amount=Decimal("2.000"),
            actual_amount=Decimal("2.500"),
            wastage=Decimal("0.500"),
        )

    def test_dashboard_stats_returns_local_date_data(self):
        response = self.client.get(
            "/api/v1/reports/dashboard-stats/", {"date": "2026-12-05"}
        )
        self.assertEqual(response.status_code, 200)
        payload = response.json()["data"]

        self.assertEqual(payload["hourlySales"], [{"hour": "01:00", "total": 100.0}])
        self.assertEqual(
            payload["topProducts"], [{"name": "Croissant", "quantity": 2.0}]
        )
        self.assertEqual(payload["paymentMethods"], [{"name": "Cash", "value": 100.0}])
        self.assertEqual(
            payload["productionVsSales"],
            [{"name": "Croissant", "produced": 10.0, "sold": 2.0}],
        )
        self.assertEqual(payload["wastage"], [{"name": "Flour", "wastage": 0.0}])
        self.assertEqual(
            payload["cashierPerformance"],
            [{"name": "Admin User", "sales": 100.0, "count": 1}],
        )
        self.assertEqual(payload["productsInStock"], 1)

    def test_dashboard_stats_excludes_other_local_dates(self):
        response = self.client.get(
            "/api/v1/reports/dashboard-stats/", {"date": "2026-12-04"}
        )
        self.assertEqual(response.status_code, 200)
        payload = response.json()["data"]
        self.assertEqual(payload["hourlySales"], [])
        self.assertEqual(payload["topProducts"], [])
        self.assertEqual(payload["cashierPerformance"], [])

    def test_export_report_succeeds_for_date_range(self):
        response = self.client.get(
            "/api/v1/reports/export/",
            {"start_date": "2026-12-05", "end_date": "2026-12-05"},
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn(
            "spreadsheetml.sheet",
            response["Content-Type"],
        )
