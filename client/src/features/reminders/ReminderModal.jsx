import { useState } from 'react';
import Modal from '../../components/common/Modal.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import Button from '../../components/common/Button.jsx';

export default function ReminderModal({ isOpen, onClose, onSave }) {
  const [formData, setFormData] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    category: 'Personal',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    onSave({
      ...formData,
      completed: false,
    });

    setFormData({
      title: '',
      date: new Date().toISOString().split('T')[0],
      time: '09:00',
      category: 'Personal',
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Reminder">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Reminder Title"
          placeholder="e.g. Call dentist for follow-up appointment"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Date"
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />

          <Input
            label="Time"
            type="time"
            value={formData.time}
            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
            required
          />
        </div>

        <Select
          label="Category"
          value={formData.category}
          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
          options={[
            { value: 'Personal', label: 'Personal' },
            { value: 'Work', label: 'Work' },
            { value: 'Health', label: 'Health' },
            { value: 'Finance', label: 'Finance' },
            { value: 'Family', label: 'Family' },
          ]}
        />

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--border)]">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            Create Reminder
          </Button>
        </div>
      </form>
    </Modal>
  );
}

