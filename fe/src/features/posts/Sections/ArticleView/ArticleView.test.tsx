import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { demoArticle } from '@/test/demo';
import { withRouter } from '@/test/router';
import { ArticleView } from './ArticleView';

describe('article page', () => {
  it('has one top heading, the body, and links to where it is filed', () => {
    const article = { ...demoArticle(), summary: '', html: '<h2>Inside</h2><p>Body text</p>' };
    render(withRouter(<ArticleView article={article} />));

    expect(screen.queryByText('Demo summary.')).not.toBeInTheDocument();

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 2, name: 'Inside' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Guides' })).toHaveAttribute('href', '/sections/guides');
    expect(screen.getByRole('link', { name: 'Writing' })).toHaveAttribute('href', '/tags/writing');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
