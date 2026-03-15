import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { CategoryFilter } from './CategoryFilter';

describe('CategoryFilter', () => {
  const mockOnChange = jest.fn();

  beforeEach(() => {
    mockOnChange.mockClear();
  });

  it('renders all category options', () => {
    const { getByText } = render(
      <CategoryFilter active="all" onChange={mockOnChange} />
    );
    expect(getByText('All')).toBeTruthy();
    expect(getByText('Groceries')).toBeTruthy();
    expect(getByText('Gas')).toBeTruthy();
    expect(getByText('Recurring')).toBeTruthy();
    expect(getByText('Dining')).toBeTruthy();
    expect(getByText('Travel')).toBeTruthy();
    expect(getByText('Other')).toBeTruthy();
  });

  it('calls onChange when a category is pressed', () => {
    const { getByLabelText } = render(
      <CategoryFilter active="all" onChange={mockOnChange} />
    );
    fireEvent.press(getByLabelText('Filter by Groceries'));
    expect(mockOnChange).toHaveBeenCalledWith('GROCERIES');
  });

  it('has accessibility role and label on each chip', () => {
    const { getByLabelText } = render(
      <CategoryFilter active="all" onChange={mockOnChange} />
    );
    expect(getByLabelText('Filter by All')).toBeTruthy();
    expect(getByLabelText('Filter by Gas')).toBeTruthy();
  });

  it('marks the active filter as selected in accessibility state', () => {
    const { getByLabelText } = render(
      <CategoryFilter active="GROCERIES" onChange={mockOnChange} />
    );
    const groceriesChip = getByLabelText('Filter by Groceries');
    expect(groceriesChip.props.accessibilityState).toEqual({ selected: true });
  });

  it('matches snapshot with "all" active', () => {
    const tree = render(
      <CategoryFilter active="all" onChange={mockOnChange} />
    );
    expect(tree.toJSON()).toMatchSnapshot();
  });
});
