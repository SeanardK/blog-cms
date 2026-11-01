import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BrandMark } from './BrandMark';

describe('brand mark', () => {
  it('reads as the publication name', () => {
    render(<BrandMark />);
    expect(screen.getByText('Margin')).toBeInTheDocument();
  });
});
