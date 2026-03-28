import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router';
import {FeaturedArticleCard} from './FeaturedArticleCard';
import type {ArticleItemFragment} from 'storefrontapi.generated';

const createMockArticle = (
  overrides?: Partial<ArticleItemFragment>,
): ArticleItemFragment =>
  ({
    id: 'gid://shopify/Article/1',
    handle: 'featured-article',
    title: 'Featured Story Title',
    excerpt:
      'A longer excerpt for the featured article that provides more context and draws readers in.',
    publishedAt: '2024-02-20T00:00:00Z',
    image: {
      id: 'gid://shopify/MediaImage/1',
      altText: 'Featured article hero',
      url: 'https://cdn.shopify.com/featured.jpg',
      width: 1600,
      height: 900,
    },
    blog: {handle: 'happenings'},
    authorV2: {name: 'Featured Author'},
    tags: ['Launches'],
    ...overrides,
  }) as ArticleItemFragment;

vi.mock('@shopify/hydrogen', () => ({
  Image: ({data, alt}: {data?: {url?: string}; alt?: string}) => (
    <img src={data?.url ?? ''} alt={alt ?? ''} data-testid="featured-image" />
  ),
}));

describe('FeaturedArticleCard', () => {
  describe('with image', () => {
    it('renders featured image, title, excerpt, and date', () => {
      const article = createMockArticle();

      render(
        <MemoryRouter>
          <FeaturedArticleCard article={article} categoryPath="/happenings" />
        </MemoryRouter>,
      );

      expect(screen.getByTestId('featured-image')).toBeInTheDocument();
      expect(screen.getByText('Featured Story Title')).toBeInTheDocument();
      expect(
        screen.getByText(/A longer excerpt for the featured article/),
      ).toBeInTheDocument();
      expect(screen.getByText(/Feb/)).toBeInTheDocument();
    });

    it('links to the correct article URL', () => {
      const article = createMockArticle();

      render(
        <MemoryRouter>
          <FeaturedArticleCard article={article} categoryPath="/general" />
        </MemoryRouter>,
      );

      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('href', '/general/featured-article');
    });

    it('has Read Full Story call to action', () => {
      const article = createMockArticle();

      render(
        <MemoryRouter>
          <FeaturedArticleCard article={article} categoryPath="/happenings" />
        </MemoryRouter>,
      );

      expect(screen.getByText(/Read Full Story/)).toBeInTheDocument();
    });
  });

  describe('without image', () => {
    it('renders title and excerpt without image', () => {
      const article = createMockArticle({image: undefined});

      render(
        <MemoryRouter>
          <FeaturedArticleCard article={article} categoryPath="/happenings" />
        </MemoryRouter>,
      );

      expect(screen.queryByTestId('featured-image')).not.toBeInTheDocument();
      expect(screen.getByText('Featured Story Title')).toBeInTheDocument();
      expect(
        screen.getByText(/A longer excerpt for the featured article/),
      ).toBeInTheDocument();
    });

    it('keeps the no-image card styling aligned with image cards', () => {
      const article = createMockArticle({image: undefined});

      const {container} = render(
        <MemoryRouter>
          <FeaturedArticleCard article={article} categoryPath="/happenings" />
        </MemoryRouter>,
      );

      expect(container.querySelector('.rounded-3xl')).toBeInTheDocument();
      expect(container.querySelector('.shadow-sm')).toBeInTheDocument();
    });

    it('keeps the title size aligned with image cards', () => {
      const article = createMockArticle({image: undefined});

      render(
        <MemoryRouter>
          <FeaturedArticleCard article={article} categoryPath="/happenings" />
        </MemoryRouter>,
      );

      const title = screen.getByText('Featured Story Title');
      expect(title.className).toContain('text-xl');
      expect(title.className).toContain('text-2xl');
    });

    it('renders excerpt with larger text in text-first mode', () => {
      const article = createMockArticle({image: undefined});

      render(
        <MemoryRouter>
          <FeaturedArticleCard article={article} categoryPath="/happenings" />
        </MemoryRouter>,
      );

      const excerpt = screen.getByText(
        /A longer excerpt for the featured article/,
      );
      expect(excerpt.className).toContain('text-base');
    });
  });

  describe('accessibility', () => {
    it('has a descriptive link with Read Full Story text', () => {
      const article = createMockArticle();

      render(
        <MemoryRouter>
          <FeaturedArticleCard article={article} categoryPath="/happenings" />
        </MemoryRouter>,
      );

      expect(screen.getByText(/Read Full Story/)).toBeInTheDocument();
    });
  });
});
