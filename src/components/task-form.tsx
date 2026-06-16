import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';

import { AppTheme, BoardAccents, Colors, PriorityColors } from '@/constants/theme';
import type { AddTaskInput, BoardStatus, TaskPriority } from '@/types/task';

type TaskFormProps = {
  onCancel: () => void;
  onSubmit: (input: AddTaskInput) => Promise<void> | void;
};

const statusOptions: { label: string; value: BoardStatus }[] = [
  { label: 'Pending', value: 'pending' },
  { label: 'Ongoing', value: 'ongoing' },
  { label: 'Done', value: 'done' },
];

const priorityOptions: { label: string; value: TaskPriority }[] = [
  { label: 'Low', value: 'low' },
  { label: 'Medium', value: 'medium' },
  { label: 'High', value: 'high' },
];

const initialForm = {
  assignee: '',
  deadline: '',
  description: '',
  priority: 'medium' as TaskPriority,
  reminderAt: '',
  requiredTime: '',
  status: 'pending' as BoardStatus,
  title: '',
};

export function TaskForm({ onCancel, onSubmit }: TaskFormProps) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { width } = useWindowDimensions();
  const isCompact = width < 430;

  function updateField<Field extends keyof typeof form>(
    field: Field,
    value: (typeof form)[Field]
  ) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
    setError('');
  }

  async function handleSubmit() {
    const title = form.title.trim();
    const deadline = form.deadline.trim();
    const reminderAt = form.reminderAt.trim();

    if (!title) {
      setError('Task title is required.');
      return;
    }

    if (!deadline) {
      setError('Deadline is required.');
      return;
    }

    if (!isValidDateInput(deadline)) {
      setError('Use a valid deadline, like 2026-06-30 or 2026-06-30T15:30.');
      return;
    }

    if (reminderAt && !isValidDateInput(reminderAt)) {
      setError('Use a valid reminder date, like 2026-06-29 or 2026-06-29T09:00.');
      return;
    }

    try {
      setIsSubmitting(true);
      await onSubmit({
        assignee: form.assignee.trim() || 'Unassigned',
        deadline,
        description: form.description.trim() || 'No description added yet.',
        priority: form.priority,
        reminderAt: reminderAt || undefined,
        requiredTime: form.requiredTime.trim() || 'Not set',
        status: form.status,
        title,
      });

      setForm(initialForm);
      setError('');
    } catch {
      setError('Could not create the task. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <View style={styles.formCard}>
      <View style={styles.formHeader}>
        <Text selectable style={styles.formTitle}>
          New Task
        </Text>
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}
          onPress={onCancel}>
          <Text selectable style={styles.cancelButtonText}>
            Cancel
          </Text>
        </Pressable>
      </View>

      <View style={styles.fieldGroup}>
        <Text selectable style={styles.label}>
          Title
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Write task title"
          placeholderTextColor={Colors.light.textSecondary}
          value={form.title}
          onChangeText={(value) => updateField('title', value)}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text selectable style={styles.label}>
          Description
        </Text>
        <TextInput
          multiline
          style={[styles.input, styles.descriptionInput]}
          placeholder="Short task description"
          placeholderTextColor={Colors.light.textSecondary}
          value={form.description}
          onChangeText={(value) => updateField('description', value)}
        />
      </View>

      <View style={[styles.twoColumnRow, isCompact && styles.stackedRow]}>
        <View style={styles.fieldGroup}>
          <Text selectable style={styles.label}>
            Assignee
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Name"
            placeholderTextColor={Colors.light.textSecondary}
            value={form.assignee}
            onChangeText={(value) => updateField('assignee', value)}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text selectable style={styles.label}>
            Required time
          </Text>
          <TextInput
            style={styles.input}
            placeholder="2 hours"
            placeholderTextColor={Colors.light.textSecondary}
            value={form.requiredTime}
            onChangeText={(value) => updateField('requiredTime', value)}
          />
        </View>
      </View>

      <View style={[styles.twoColumnRow, isCompact && styles.stackedRow]}>
        <View style={styles.fieldGroup}>
          <Text selectable style={styles.label}>
            Deadline
          </Text>
          <TextInput
            autoCapitalize="none"
            keyboardType="numbers-and-punctuation"
            style={styles.input}
            placeholder="2026-06-30"
            placeholderTextColor={Colors.light.textSecondary}
            value={form.deadline}
            onChangeText={(value) => updateField('deadline', value)}
          />
          <Text selectable style={styles.helperText}>
            Use YYYY-MM-DD or add time with YYYY-MM-DDTHH:mm
          </Text>
        </View>

        <View style={styles.fieldGroup}>
          <Text selectable style={styles.label}>
            Reminder
          </Text>
          <TextInput
            autoCapitalize="none"
            keyboardType="numbers-and-punctuation"
            style={styles.input}
            placeholder="2026-06-29T09:00"
            placeholderTextColor={Colors.light.textSecondary}
            value={form.reminderAt}
            onChangeText={(value) => updateField('reminderAt', value)}
          />
          <Text selectable style={styles.helperText}>
            Optional reminder before the deadline
          </Text>
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text selectable style={styles.label}>
          Status
        </Text>
        <View style={styles.segmentRow}>
          {statusOptions.map((option) => {
            const isSelected = form.status === option.value;

            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                style={({ pressed }) => [
                  styles.segmentButton,
                  isSelected && {
                    backgroundColor: BoardAccents[option.value],
                    borderColor: BoardAccents[option.value],
                  },
                  pressed && !isSelected && styles.pressed,
                ]}
                onPress={() => updateField('status', option.value)}>
                <Text
                  selectable
                  style={[styles.segmentText, isSelected && styles.selectedSegmentText]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text selectable style={styles.label}>
          Priority
        </Text>
        <View style={styles.segmentRow}>
          {priorityOptions.map((option) => {
            const isSelected = form.priority === option.value;

            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                style={({ pressed }) => [
                  styles.segmentButton,
                  isSelected && {
                    backgroundColor: PriorityColors[option.value],
                    borderColor: PriorityColors[option.value],
                  },
                  pressed && !isSelected && styles.pressed,
                ]}
                onPress={() => updateField('priority', option.value)}>
                <Text
                  selectable
                  style={[styles.segmentText, isSelected && styles.selectedSegmentText]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {error ? (
        <Text selectable style={styles.errorText}>
          {error}
        </Text>
      ) : null}

      <Pressable
        accessibilityRole="button"
        disabled={isSubmitting}
        style={({ pressed }) => [
          styles.submitButton,
          isSubmitting && styles.disabledButton,
          pressed && !isSubmitting && styles.pressed,
        ]}
        onPress={handleSubmit}>
        <Text selectable style={styles.submitButtonText}>
          {isSubmitting ? 'Creating...' : 'Create Task'}
        </Text>
      </Pressable>
    </View>
  );
}

function isValidDateInput(value: string) {
  const normalizedValue = value.includes('T') ? value : `${value}T12:00:00`;
  return !Number.isNaN(new Date(normalizedValue).getTime());
}

const styles = StyleSheet.create({
  formCard: {
    backgroundColor: Colors.light.backgroundElement,
    borderColor: Colors.light.border,
    borderRadius: AppTheme.radius.xl,
    borderWidth: 1,
    gap: 14,
    padding: 18,
    boxShadow: AppTheme.shadow.sm,
  },
  formHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  formTitle: {
    color: Colors.light.text,
    fontSize: 20,
    fontWeight: '800',
  },
  cancelButton: {
    backgroundColor: Colors.light.primarySoft,
    borderRadius: AppTheme.radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cancelButtonText: {
    color: Colors.light.primaryDeep,
    fontSize: 13,
    fontWeight: '800',
  },
  fieldGroup: {
    flex: 1,
    gap: 6,
  },
  label: {
    color: Colors.light.text,
    fontSize: 13,
    fontWeight: '800',
  },
  helperText: {
    color: Colors.light.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 15,
  },
  input: {
    backgroundColor: Colors.light.background,
    borderColor: Colors.light.border,
    borderRadius: AppTheme.radius.md,
    borderWidth: 1,
    color: Colors.light.text,
    fontSize: 14,
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  descriptionInput: {
    minHeight: 86,
    textAlignVertical: 'top',
  },
  twoColumnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  stackedRow: {
    flexDirection: 'column',
  },
  segmentRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  segmentButton: {
    backgroundColor: Colors.light.background,
    borderColor: Colors.light.border,
    borderRadius: AppTheme.radius.pill,
    borderWidth: 1,
    paddingHorizontal: 12,
    minHeight: 40,
    paddingVertical: 9,
  },
  segmentText: {
    color: Colors.light.textSecondary,
    fontSize: 13,
    fontWeight: '800',
  },
  selectedSegmentText: {
    color: Colors.light.white,
  },
  errorText: {
    color: Colors.light.danger,
    fontSize: 13,
    fontWeight: '800',
  },
  submitButton: {
    alignItems: 'center',
    backgroundColor: Colors.light.primary,
    borderRadius: AppTheme.radius.md,
    minHeight: 48,
    padding: 14,
  },
  disabledButton: {
    opacity: 0.72,
  },
  submitButtonText: {
    color: Colors.light.white,
    fontSize: 15,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.72,
  },
});
