/* eslint-disable */
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type DestinationBySlugQueryVariables = Exact<{
  filter: string;
  preview: boolean;
}>;


export type DestinationBySlugQuery = { queryDestinationsContents: Array<{ id: string, editToken?: string | null, flatData: { name: string | null, summary: string | null, photo: Array<{ id: string }> | null, parent: Array<{ flatData: { name: string | null, slug: string | null, parent: Array<{ flatData: { name: string | null, slug: string | null } }> | null } }> | null }, referencingHotelsContents: Array<{ id: string, editToken?: string | null, flatData: { name: string | null, slug: string | null, place: string | null, summary: string | null, priceFrom: number | null, photos: Array<{ id: string }> | null } }> | null, referencingPostsContents: Array<{ id: string, editToken?: string | null, flatData: { title: string | null, slug: string | null, summary: string | null, category: string | null, published: string | null, cover: Array<{ id: string }> | null } }> | null, referencingDestinationsContents: Array<{ id: string, referencingDestinationsContents: Array<{ id: string, flatData: { name: string | null, slug: string | null }, referencingHotelsContents: Array<{ id: string, editToken?: string | null, flatData: { name: string | null, slug: string | null, place: string | null, summary: string | null, priceFrom: number | null, photos: Array<{ id: string }> | null } }> | null, referencingPostsContents: Array<{ id: string, editToken?: string | null, flatData: { title: string | null, slug: string | null, summary: string | null, category: string | null, published: string | null, cover: Array<{ id: string }> | null } }> | null }> | null, flatData: { name: string | null, slug: string | null }, referencingHotelsContents: Array<{ id: string, editToken?: string | null, flatData: { name: string | null, slug: string | null, place: string | null, summary: string | null, priceFrom: number | null, photos: Array<{ id: string }> | null } }> | null, referencingPostsContents: Array<{ id: string, editToken?: string | null, flatData: { title: string | null, slug: string | null, summary: string | null, category: string | null, published: string | null, cover: Array<{ id: string }> | null } }> | null }> | null }> | null };

export type ChildDestinationFragment = { id: string, flatData: { name: string | null, slug: string | null }, referencingHotelsContents: Array<{ id: string, editToken?: string | null, flatData: { name: string | null, slug: string | null, place: string | null, summary: string | null, priceFrom: number | null, photos: Array<{ id: string }> | null } }> | null, referencingPostsContents: Array<{ id: string, editToken?: string | null, flatData: { title: string | null, slug: string | null, summary: string | null, category: string | null, published: string | null, cover: Array<{ id: string }> | null } }> | null };

export type PostCardFragment = { id: string, editToken?: string | null, flatData: { title: string | null, slug: string | null, summary: string | null, category: string | null, published: string | null, cover: Array<{ id: string }> | null } };

export type PostBySlugQueryVariables = Exact<{
  filter: string;
  preview: boolean;
}>;


export type PostBySlugQuery = { queryPostsContents: Array<{ id: string, editToken?: string | null, flatData: { title: string | null, summary: string | null, category: string | null, published: string | null, cover: Array<{ id: string }> | null, author: Array<{ flatData: { name: string | null, role: string | null } }> | null, body: Array<
        | { __typename: 'GalleryComponent', caption: string | null, images: Array<{ id: string }> | null }
        | { __typename: 'HotelListComponent', title: string | null, hotels: Array<{ id: string, editToken?: string | null, flatData: { name: string | null, slug: string | null, place: string | null, summary: string | null, priceFrom: number | null, photos: Array<{ id: string }> | null } }> | null }
        | { __typename: 'PhotoNotesComponent', title: string | null, photo: unknown }
        | { __typename: 'QuoteComponent', source: string | null, quote: string | null }
        | { __typename: 'TextComponent', content: { text: string | null, contents: Array<{ id: string, editToken?: string | null, flatData: { name: string | null, slug: string | null, place: string | null, summary: string | null, priceFrom: number | null, photos: Array<{ id: string }> | null } }> } | null }
      > | null } }> | null };

export type PageBySlugQueryVariables = Exact<{
  filter: string;
  preview: boolean;
}>;


export type PageBySlugQuery = { queryPagesContents: Array<{ id: string, editToken?: string | null, flatData: { title: string | null, description: string | null, sections: Array<
        | { __typename: 'GalleryComponent', caption: string | null, images: Array<{ id: string }> | null }
        | { __typename: 'HeroComponent', title: string | null, linkText: string | null, linkUrl: string | null, intro: string | null, image: Array<{ id: string }> | null }
        | { __typename: 'HotelListComponent', title: string | null, hotels: Array<{ id: string, editToken?: string | null, flatData: { name: string | null, slug: string | null, place: string | null, summary: string | null, priceFrom: number | null, photos: Array<{ id: string }> | null } }> | null }
        | { __typename: 'LatestPostsComponent', title: string | null, count: number | null }
        | { __typename: 'OfferListComponent', title: string | null }
        | { __typename: 'PhotoNotesComponent', title: string | null, photo: unknown }
        | { __typename: 'QuoteComponent', source: string | null, quote: string | null }
        | { __typename: 'TextComponent', content: { text: string | null, contents: Array<{ id: string, editToken?: string | null, flatData: { name: string | null, slug: string | null, place: string | null, summary: string | null, priceFrom: number | null, photos: Array<{ id: string }> | null } }> } | null }
      > | null } }> | null };

export type GalleryFragment = { caption: string | null, images: Array<{ id: string }> | null };

export type HeroFragment = { title: string | null, linkText: string | null, linkUrl: string | null, intro: string | null, image: Array<{ id: string }> | null };

export type HotelCardFragment = { id: string, editToken?: string | null, flatData: { name: string | null, slug: string | null, place: string | null, summary: string | null, priceFrom: number | null, photos: Array<{ id: string }> | null } };

export type HotelListFragment = { title: string | null, hotels: Array<{ id: string, editToken?: string | null, flatData: { name: string | null, slug: string | null, place: string | null, summary: string | null, priceFrom: number | null, photos: Array<{ id: string }> | null } }> | null };

export type LatestPostsFragment = { title: string | null, count: number | null };

export type OfferListFragment = { title: string | null };

export type PhotoNotesFragment = { title: string | null, photo: unknown };

export type QuoteFragment = { source: string | null, quote: string | null };

export type TextFragment = { content: { text: string | null, contents: Array<{ id: string, editToken?: string | null, flatData: { name: string | null, slug: string | null, place: string | null, summary: string | null, priceFrom: number | null, photos: Array<{ id: string }> | null } }> } | null };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}
export const HotelCardFragmentDoc = new TypedDocumentString(`
    fragment HotelCard on Hotels {
  id
  editToken @include(if: $preview)
  flatData {
    name
    slug
    place
    summary
    priceFrom
    photos {
      id
    }
  }
}
    `, {"fragmentName":"HotelCard"}) as unknown as TypedDocumentString<HotelCardFragment, unknown>;
export const PostCardFragmentDoc = new TypedDocumentString(`
    fragment PostCard on Posts {
  id
  editToken @include(if: $preview)
  flatData {
    title
    slug
    summary
    category
    published
    cover {
      id
    }
  }
}
    `, {"fragmentName":"PostCard"}) as unknown as TypedDocumentString<PostCardFragment, unknown>;
export const ChildDestinationFragmentDoc = new TypedDocumentString(`
    fragment ChildDestination on Destinations {
  id
  flatData {
    name
    slug
  }
  referencingHotelsContents {
    ...HotelCard
  }
  referencingPostsContents {
    ...PostCard
  }
}
    fragment PostCard on Posts {
  id
  editToken @include(if: $preview)
  flatData {
    title
    slug
    summary
    category
    published
    cover {
      id
    }
  }
}
fragment HotelCard on Hotels {
  id
  editToken @include(if: $preview)
  flatData {
    name
    slug
    place
    summary
    priceFrom
    photos {
      id
    }
  }
}`, {"fragmentName":"ChildDestination"}) as unknown as TypedDocumentString<ChildDestinationFragment, unknown>;
export const GalleryFragmentDoc = new TypedDocumentString(`
    fragment Gallery on GalleryComponent {
  caption
  images {
    id
  }
}
    `, {"fragmentName":"Gallery"}) as unknown as TypedDocumentString<GalleryFragment, unknown>;
export const HeroFragmentDoc = new TypedDocumentString(`
    fragment Hero on HeroComponent {
  title
  intro: text
  image {
    id
  }
  linkText
  linkUrl
}
    `, {"fragmentName":"Hero"}) as unknown as TypedDocumentString<HeroFragment, unknown>;
export const HotelListFragmentDoc = new TypedDocumentString(`
    fragment HotelList on HotelListComponent {
  title
  hotels {
    ...HotelCard
  }
}
    fragment HotelCard on Hotels {
  id
  editToken @include(if: $preview)
  flatData {
    name
    slug
    place
    summary
    priceFrom
    photos {
      id
    }
  }
}`, {"fragmentName":"HotelList"}) as unknown as TypedDocumentString<HotelListFragment, unknown>;
export const LatestPostsFragmentDoc = new TypedDocumentString(`
    fragment LatestPosts on LatestPostsComponent {
  title
  count
}
    `, {"fragmentName":"LatestPosts"}) as unknown as TypedDocumentString<LatestPostsFragment, unknown>;
export const OfferListFragmentDoc = new TypedDocumentString(`
    fragment OfferList on OfferListComponent {
  title
}
    `, {"fragmentName":"OfferList"}) as unknown as TypedDocumentString<OfferListFragment, unknown>;
export const PhotoNotesFragmentDoc = new TypedDocumentString(`
    fragment PhotoNotes on PhotoNotesComponent {
  title
  photo
}
    `, {"fragmentName":"PhotoNotes"}) as unknown as TypedDocumentString<PhotoNotesFragment, unknown>;
export const QuoteFragmentDoc = new TypedDocumentString(`
    fragment Quote on QuoteComponent {
  quote: text
  source
}
    `, {"fragmentName":"Quote"}) as unknown as TypedDocumentString<QuoteFragment, unknown>;
export const TextFragmentDoc = new TypedDocumentString(`
    fragment Text on TextComponent {
  content: text {
    text
    contents {
      ...HotelCard
    }
  }
}
    fragment HotelCard on Hotels {
  id
  editToken @include(if: $preview)
  flatData {
    name
    slug
    place
    summary
    priceFrom
    photos {
      id
    }
  }
}`, {"fragmentName":"Text"}) as unknown as TypedDocumentString<TextFragment, unknown>;
export const DestinationBySlugDocument = new TypedDocumentString(`
    query DestinationBySlug($filter: String!, $preview: Boolean!) {
  queryDestinationsContents(filter: $filter, top: 1) {
    id
    editToken @include(if: $preview)
    flatData {
      name
      summary
      photo {
        id
      }
      parent {
        flatData {
          name
          slug
          parent {
            flatData {
              name
              slug
            }
          }
        }
      }
    }
    referencingHotelsContents {
      ...HotelCard
    }
    referencingPostsContents {
      ...PostCard
    }
    referencingDestinationsContents(orderby: "data/slug/iv") {
      ...ChildDestination
      referencingDestinationsContents(orderby: "data/slug/iv") {
        ...ChildDestination
      }
    }
  }
}
    fragment ChildDestination on Destinations {
  id
  flatData {
    name
    slug
  }
  referencingHotelsContents {
    ...HotelCard
  }
  referencingPostsContents {
    ...PostCard
  }
}
fragment PostCard on Posts {
  id
  editToken @include(if: $preview)
  flatData {
    title
    slug
    summary
    category
    published
    cover {
      id
    }
  }
}
fragment HotelCard on Hotels {
  id
  editToken @include(if: $preview)
  flatData {
    name
    slug
    place
    summary
    priceFrom
    photos {
      id
    }
  }
}`) as unknown as TypedDocumentString<DestinationBySlugQuery, DestinationBySlugQueryVariables>;
export const PostBySlugDocument = new TypedDocumentString(`
    query PostBySlug($filter: String!, $preview: Boolean!) {
  queryPostsContents(filter: $filter, top: 1) {
    id
    editToken @include(if: $preview)
    flatData {
      title
      summary
      category
      published
      cover {
        id
      }
      author {
        flatData {
          name
          role
        }
      }
      body {
        __typename
        ...Gallery
        ...HotelList
        ...PhotoNotes
        ...Quote
        ...Text
      }
    }
  }
}
    fragment Gallery on GalleryComponent {
  caption
  images {
    id
  }
}
fragment HotelCard on Hotels {
  id
  editToken @include(if: $preview)
  flatData {
    name
    slug
    place
    summary
    priceFrom
    photos {
      id
    }
  }
}
fragment HotelList on HotelListComponent {
  title
  hotels {
    ...HotelCard
  }
}
fragment PhotoNotes on PhotoNotesComponent {
  title
  photo
}
fragment Quote on QuoteComponent {
  quote: text
  source
}
fragment Text on TextComponent {
  content: text {
    text
    contents {
      ...HotelCard
    }
  }
}`) as unknown as TypedDocumentString<PostBySlugQuery, PostBySlugQueryVariables>;
export const PageBySlugDocument = new TypedDocumentString(`
    query PageBySlug($filter: String!, $preview: Boolean!) {
  queryPagesContents(filter: $filter, top: 1) {
    id
    editToken @include(if: $preview)
    flatData {
      title
      description
      sections {
        __typename
        ...Gallery
        ...Hero
        ...HotelList
        ...LatestPosts
        ...OfferList
        ...PhotoNotes
        ...Quote
        ...Text
      }
    }
  }
}
    fragment Gallery on GalleryComponent {
  caption
  images {
    id
  }
}
fragment Hero on HeroComponent {
  title
  intro: text
  image {
    id
  }
  linkText
  linkUrl
}
fragment HotelCard on Hotels {
  id
  editToken @include(if: $preview)
  flatData {
    name
    slug
    place
    summary
    priceFrom
    photos {
      id
    }
  }
}
fragment HotelList on HotelListComponent {
  title
  hotels {
    ...HotelCard
  }
}
fragment LatestPosts on LatestPostsComponent {
  title
  count
}
fragment OfferList on OfferListComponent {
  title
}
fragment PhotoNotes on PhotoNotesComponent {
  title
  photo
}
fragment Quote on QuoteComponent {
  quote: text
  source
}
fragment Text on TextComponent {
  content: text {
    text
    contents {
      ...HotelCard
    }
  }
}`) as unknown as TypedDocumentString<PageBySlugQuery, PageBySlugQueryVariables>;