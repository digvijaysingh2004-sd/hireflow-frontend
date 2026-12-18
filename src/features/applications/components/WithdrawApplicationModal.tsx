import React, { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { useToast } from '../../../components/ui/ToastContext';
import { getErrorMessage } from '../../../lib/apiError';
import { applicationsApi } from '../api/applicationsApi';
import { AlertCircle } from 'lucide-react';

interface WithdrawApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  applicationId: string;
  onSuccess: () => void;
}

export const WithdrawApplicationModal: React.FC<WithdrawApplicationModalProps> = ({
  isOpen,
  onClose,
  applicationId,
  onSuccess,
}) => {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      addToast('Please provide a reason for withdrawal', 'error');
      return;
    }
    setLoading(true);
    try {
      await applicationsApi.withdrawApplication(applicationId, reason.trim());
      addToast('Application withdrawn successfully', 'success');
      onSuccess();
      onClose();
    } catch (err: unknown) {
      addToast(getErrorMessage(err, 'Failed to withdraw application'), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Withdraw Application" maxWidth="max-w-md">
      <form onSubmit={handleWithdraw} className="space-y-4">
        <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-2xl border border-amber-200 text-amber-800 text-[15px]">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
          <span>
            Withdrawing your application is permanent. The hiring team will be notified of your decision.
          </span>
        </div>

        <div>
          <label className="block text-[15px] font-medium text-brand-700 mb-1">
            Reason for Withdrawal <span className="text-red-500">*</span>
          </label>
          <textarea
            required
            rows={3}
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., Accepted another offer, Position no longer fits goals..."
            className="w-full px-3 py-2 text-[15px] border border-mist-300 rounded-2xl focus:outline-none focus:ring-1 focus:ring-ember-500 focus:border-transparent text-brand-950"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" isLoading={loading}>
            Confirm Withdrawal
          </Button>
        </div>
      </form>
    </Modal>
  );
};
