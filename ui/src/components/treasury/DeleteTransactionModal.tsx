import { tr } from "../../locales";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button } from "@heroui/react";
import { formatMoney } from "../../lib/utils";

interface DeleteTransactionModalProps {
    isOpen: boolean;
    transaction: { id: number; type: "deposit" | "withdrawal"; amount: number } | null;
    onClose: () => void;
    onConfirm: () => void;
}

export function DeleteTransactionModal({
    isOpen,
    transaction,
    onClose,
    onConfirm,
}: DeleteTransactionModalProps) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} size="md">
            <ModalContent>
                <ModalHeader className="flex flex-col gap-1">{tr("Delete activity?")}</ModalHeader>
                <ModalBody>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                        {tr("This will remove the")}{" "}
                        <span className="font-semibold">
                            {transaction?.type === "deposit" ? "deposit" : "withdrawal"}
                        </span>{" "}
                        {tr("activity. This action cannot be undone.")}
                    </p>
                    {transaction ? (
                        <p className="text-sm text-slate-500">
                            {tr("Amount:")} {formatMoney(transaction.amount)} {tr("Birr")}
                        </p>
                    ) : null}
                </ModalBody>
                <ModalFooter>
                    <Button variant="light" onPress={onClose}>
                        {tr("Cancel")}
                    </Button>
                    <Button color="danger" onPress={onConfirm}>
                        Delete
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}
