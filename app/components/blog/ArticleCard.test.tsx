import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {ArticleCard} from './ArticleCard';
import type {ArticleItemFragment} from 'storefrontapi.generated';

const createMockArticle = (
  overrides?: Partial<ArticleItemFragment>,
): ArticleItemFragment =>
  ({
    id: 'gid://shopify/Article/1',
    handle: 'test-article',
    title: 'Test Article Title',
    excerpt: 'This is a compelling excerpt for the article card.',
    publishedAt: '2024-01-15T00:00:00Z',
    image: {
      id: 'gid://shopify/MediaImage/1',
      altText: 'Article hero image',
      url: 'https://cdn.shopify.com/image.jpg',
      width: 1200,
      height: 800,
    },
    blog: {handle: 'general'},
    authorV2: {name: 'Test Author'},
    tags: ['Events', 'News'],
    ...overrides,
  }) as ArticleItemFragment;

vi.mock('@shopify/hydrogen', () => ({
  Image: ({data, alt}: {data?: {url?: string}; alt?: string}) => (
    <img src={data?.url ?? ''} alt={alt ?? ''} data-testid="article-image" />
  ),
}));

describe('ArticleCard', () => {
  describe('with image', () => {
    it('renders article image, title, excerpt, and date', () => {
      const article = createMockArticle();

      render(
        <MemoryRouter>
          <ArticleCard article={article} categoryPath="/general" />
        </MemoryRouter>,
      );

      expect(screen.getByTestId('article-image')).toBeInTheDocument();
      expect(screen.getByText('Test Article Title')).toBeInTheDocument();
      expect(
        screen.getByText('This is a compelling excerpt for the article card.'),
      ).toBeInTheDocument();
      expect(screen.getByText(/Jan/)).toBeInTheDocument();
    });

    it('links to the correct article URL', () => {
      const article = createMockArticle();

      render(
        <MemoryRouter>
          <ArticleCard article={article} categoryPath="/happenings" />
        </MemoryRouter>,
      );

      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('href', '/happenings/test-article');
    });

    it('shows tags when showTags is true', () => {
      const article = createMockArticle();

      render(
        <MemoryRouter>
          <ArticleCard article={article} categoryPath="/general" showTags />
        </MemoryRouter>,
      );

      expect(screen.getByText('Events')).toBeInTheDocument();
      expect(screen.getByText('News')).toBeInTheDocument();
    });
  });

  describe('without image', () => {
    it('renders title and excerpt without image', () => {
      const article = createMockArticle({image: undefined});

      render(
        <MemoryRouter>
          <ArticleCard article={article} categoryPath="/general" />
        </MemoryRouter>,
      );

      expect(screen.queryByTestId('article-image')).not.toBeInTheDocument();
      expect(screen.getByText('Test Article Title')).toBeInTheDocument();
      expect(
        screen.getByText('This is a compelling excerpt for the article card.'),
      ).toBeInTheDocument();
    });

    it('applies text-first editorial styling', () => {
      const article = createMockArticle({image: undefined});

      const {container} = render(
        <MemoryRouter>
          <ArticleCard article={article} categoryPath="/general" />
        </MemoryRouter>,
      );

      expect(container.querySelector('.bg-gradient-to-br')).toBeInTheDocument();
      expect(container.querySelector('.bg-primary\\/60')).toBeInTheDocument();
      expect(
        container.querySelector('.border-primary\\/40'),
      ).toBeInTheDocument();
    });

    it('uses larger typography for text-first layout', () => {
      const article = createMockArticle({image: undefined});

      render(
        <MemoryRouter>
          <ArticleCard article={article} categoryPath="/general" />
        </MemoryRouter>,
      );

      const title = screen.getByText('Test Article Title');
      expect(title.className).toContain('text-xl');
    });
  });

  describe('accessibility', () => {
    it('has a descriptive link with Read More text', () => {
      const article = createMockArticle();

      render(
        <MemoryRouter>
          <ArticleCard article={article} categoryPath="/general" />
        </MemoryRouter>,
      );

      expect(screen.getByText(/Read More/)).toBeInTheDocument();
    });
  });
});
