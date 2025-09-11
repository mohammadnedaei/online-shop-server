import React from 'react';
import { Select, Option } from '@strapi/design-system/Select';

const StatusField = ({ value, onChange, name, error }) => {
  const statusOptions = [
    { value: 'draft', label: 'Draft' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'archived', label: 'Archived' },
    { value: 'published', label: 'Published' }
  ];

  // Ensure we have a valid value
  const currentValue = value && statusOptions.find(opt => opt.value === value) ? value : 'draft';

  return (
    <Select
      name={name}
      value={currentValue}
      onChange={(newValue) => {
        if (onChange) {
          onChange({ target: { name, value: newValue } });
        }
      }}
      error={error}
      placeholder="Choose status"
    >
      {statusOptions.map((option) => (
        <Option key={option.value} value={option.value}>
          {option.label}
        </Option>
      ))}
    </Select>
  );
};

export default StatusField;