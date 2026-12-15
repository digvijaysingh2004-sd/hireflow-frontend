import React, { useState } from 'react';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { useToast } from '../../../components/ui/ToastContext';
import { getErrorMessage } from '../../../lib/apiError';
import { safeHttpUrl } from '../../../lib/url';
import { interviewsApi } from '../../interviews/api/interviewsApi';

// datetime-local inputs work in local time, so toISOString() would show the wrong hour
const toLocalInputValue = (date: Date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

interface ScheduleInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  applicationId: string;
  candidateLabel: string;
  onSuccess: () => void;
}

export const ScheduleInterviewModal: React.FC<ScheduleInterviewModalProps> = ({
  isOpen,
  onClose,
  applicationId,
  candidateLabel,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  // Set default start time 1 day in future
  const tomorrow = new Date(Date.now() + 86400000);
  const defaultStartStr = toLocalInputValue(tomorrow);
  const defaultEndStr = toLocalInputValue(new Date(tomorrow.getTime() + 3600000));

  const [startTime, setStartTime] = useState(defaultStartStr);
  const [endTime, setEndTime] = useState(defaultEndStr);
  const [meetingUrl, setMeetingUrl] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!startTime || !endTime) {
      addToast('Please fill in the start and end time.', 'error');
      return;
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start <= new Date()) {
      addToast('Start time must be in the future.', 'error');
      return;
    }

    if (end <= start) {
      addToast('End time must be after start time.', 'error');
      return;
    }

    const meetingLink = meetingUrl.trim();
    if (meetingLink && !safeHttpUrl(meetingLink)) {
      addToast('Meeting URL must start with http:// or https://', 'error');
      return;
    }

    setLoading(true);
    try {
      await interviewsApi.scheduleInterview(applicationId, {
        startsAtUtc: start.toISOString(),
        endsAtUtc: end.toISOString(),
        meetingUrl: meetingLink || undefined,
        notes: notes.trim() || undefined,
      });
      addToast('Interview scheduled successfully!', 'success');
      onSuccess();
      onClose();
    } catch (err: unknown) {
      addToast(getErrorMessage(err, 'Failed to schedule interview'), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Schedule Candidate Interview" maxWidth="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 bg-indigo-50 rounded-lg text-xs text-indigo-900 border border-indigo-100 font-medium">
          Scheduling interview for: <span className="font-bold">{candidateLabel}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
              Start Time <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
              End Time <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
            />
          </div>
        </div>

        <Input
          label="Meeting URL (Google Meet / Zoom / Teams)"
          type="url"
          maxLength={500}
          placeholder="https://meet.google.com/..."
          value={meetingUrl}
          onChange={(e) => setMeetingUrl(e.target.value)}
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
            Notes / Instructions for Candidate
          </label>
          <textarea
            rows={3}
            maxLength={2000}
            placeholder="Technical round with the platform team. Please have your IDE ready for live coding..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={loading}>
            Schedule Interview
          </Button>
        </div>
      </form>
    </Modal>
  );
};
