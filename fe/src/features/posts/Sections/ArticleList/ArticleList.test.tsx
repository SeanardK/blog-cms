import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { demoArticle } from '@/test/demo';
import { withRouter } from '@/test/router';
import { ArticleList } from './ArticleList';

const articles = [demoArticle(), demoArticle({ slug: 'demo-second', title: 'Demo: second' })];

describe('article list', () => {
  it('leads with the newest article and links each one by its address', () => {
    render(withRouter(<ArticleList result={{ articles, page: 1, pages: 1 }} aside={<p>side panel</p>} />));

    expect(screen.getByRole('link', { name: 'Demo: a story' })).toHaveAttribute(
      'href',
      '/articles/demo-a-story',
    );
    expect(screen.getByRole('link', { name: 'Demo: second' })).toBeInTheDocument();
    expect(screen.getByText('side panel')).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Pages' })).not.toBeInTheDocument();
  });

  it('drops the lead and offers newer pages further in', () => {
    render(withRouter(<ArticleList result={{ articles, page: 2, pages: 3 }} aside={<p>side panel</p>} />));

    expect(screen.queryByText('side panel')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Newer' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Older' })).toHaveAttribute('href', '/?page=3');
  });

  it('says when there is nothing to read', () => {
    render(withRouter(<ArticleList result={{ articles: [], page: 1, pages: 1 }} />));

    expect(screen.getByText('No articles yet')).toBeInTheDocument();
  });
});
