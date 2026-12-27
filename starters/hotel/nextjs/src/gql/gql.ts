/* eslint-disable */
import * as types from './graphql';



/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n    query PostBySlug($filter: String!, $preview: Boolean!) {\n        queryPostsContents(filter: $filter, top: 1) {\n            id\n            editToken @include(if: $preview)\n            flatData {\n                title\n                summary\n                category\n                published\n                cover {\n                    id\n                }\n                author {\n                    flatData {\n                        name\n                        role\n                    }\n                }\n                body {\n                    __typename\n                    ...Gallery\n                    ...HotelList\n                    ...PhotoNotes\n                    ...Quote\n                    ...Text\n                }\n            }\n        }\n    }\n": typeof types.PostBySlugDocument,
    "\n    query PageBySlug($filter: String!, $preview: Boolean!) {\n        queryPagesContents(filter: $filter, top: 1) {\n            id\n            editToken @include(if: $preview)\n            flatData {\n                title\n                description\n                sections {\n                    __typename\n                    ...Gallery\n                    ...Hero\n                    ...HotelList\n                    ...LatestPosts\n                    ...PhotoNotes\n                    ...Quote\n                    ...Text\n                }\n            }\n        }\n    }\n": typeof types.PageBySlugDocument,
    "\n    fragment Gallery on GalleryComponent {\n        caption\n        images {\n            id\n        }\n    }\n": typeof types.GalleryFragmentDoc,
    "\n    fragment Hero on HeroComponent {\n        title\n        intro: text\n        image {\n            id\n        }\n        linkText\n        linkUrl\n    }\n": typeof types.HeroFragmentDoc,
    "\n    fragment HotelCard on Hotels {\n        id\n        editToken @include(if: $preview)\n        flatData {\n            name\n            slug\n            place\n            summary\n            priceFrom\n            photos {\n                id\n            }\n        }\n    }\n": typeof types.HotelCardFragmentDoc,
    "\n    fragment HotelList on HotelListComponent {\n        title\n        hotels {\n            ...HotelCard\n        }\n    }\n": typeof types.HotelListFragmentDoc,
    "\n    fragment LatestPosts on LatestPostsComponent {\n        title\n        count\n    }\n": typeof types.LatestPostsFragmentDoc,
    "\n    fragment PhotoNotes on PhotoNotesComponent {\n        title\n        photo\n    }\n": typeof types.PhotoNotesFragmentDoc,
    "\n    fragment Quote on QuoteComponent {\n        quote: text\n        source\n    }\n": typeof types.QuoteFragmentDoc,
    "\n    fragment Text on TextComponent {\n        content: text {\n            text\n            contents {\n                ...HotelCard\n            }\n        }\n    }\n": typeof types.TextFragmentDoc,
};
const documents: Documents = {
    "\n    query PostBySlug($filter: String!, $preview: Boolean!) {\n        queryPostsContents(filter: $filter, top: 1) {\n            id\n            editToken @include(if: $preview)\n            flatData {\n                title\n                summary\n                category\n                published\n                cover {\n                    id\n                }\n                author {\n                    flatData {\n                        name\n                        role\n                    }\n                }\n                body {\n                    __typename\n                    ...Gallery\n                    ...HotelList\n                    ...PhotoNotes\n                    ...Quote\n                    ...Text\n                }\n            }\n        }\n    }\n": types.PostBySlugDocument,
    "\n    query PageBySlug($filter: String!, $preview: Boolean!) {\n        queryPagesContents(filter: $filter, top: 1) {\n            id\n            editToken @include(if: $preview)\n            flatData {\n                title\n                description\n                sections {\n                    __typename\n                    ...Gallery\n                    ...Hero\n                    ...HotelList\n                    ...LatestPosts\n                    ...PhotoNotes\n                    ...Quote\n                    ...Text\n                }\n            }\n        }\n    }\n": types.PageBySlugDocument,
    "\n    fragment Gallery on GalleryComponent {\n        caption\n        images {\n            id\n        }\n    }\n": types.GalleryFragmentDoc,
    "\n    fragment Hero on HeroComponent {\n        title\n        intro: text\n        image {\n            id\n        }\n        linkText\n        linkUrl\n    }\n": types.HeroFragmentDoc,
    "\n    fragment HotelCard on Hotels {\n        id\n        editToken @include(if: $preview)\n        flatData {\n            name\n            slug\n            place\n            summary\n            priceFrom\n            photos {\n                id\n            }\n        }\n    }\n": types.HotelCardFragmentDoc,
    "\n    fragment HotelList on HotelListComponent {\n        title\n        hotels {\n            ...HotelCard\n        }\n    }\n": types.HotelListFragmentDoc,
    "\n    fragment LatestPosts on LatestPostsComponent {\n        title\n        count\n    }\n": types.LatestPostsFragmentDoc,
    "\n    fragment PhotoNotes on PhotoNotesComponent {\n        title\n        photo\n    }\n": types.PhotoNotesFragmentDoc,
    "\n    fragment Quote on QuoteComponent {\n        quote: text\n        source\n    }\n": types.QuoteFragmentDoc,
    "\n    fragment Text on TextComponent {\n        content: text {\n            text\n            contents {\n                ...HotelCard\n            }\n        }\n    }\n": types.TextFragmentDoc,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query PostBySlug($filter: String!, $preview: Boolean!) {\n        queryPostsContents(filter: $filter, top: 1) {\n            id\n            editToken @include(if: $preview)\n            flatData {\n                title\n                summary\n                category\n                published\n                cover {\n                    id\n                }\n                author {\n                    flatData {\n                        name\n                        role\n                    }\n                }\n                body {\n                    __typename\n                    ...Gallery\n                    ...HotelList\n                    ...PhotoNotes\n                    ...Quote\n                    ...Text\n                }\n            }\n        }\n    }\n"): typeof import('./graphql').PostBySlugDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query PageBySlug($filter: String!, $preview: Boolean!) {\n        queryPagesContents(filter: $filter, top: 1) {\n            id\n            editToken @include(if: $preview)\n            flatData {\n                title\n                description\n                sections {\n                    __typename\n                    ...Gallery\n                    ...Hero\n                    ...HotelList\n                    ...LatestPosts\n                    ...PhotoNotes\n                    ...Quote\n                    ...Text\n                }\n            }\n        }\n    }\n"): typeof import('./graphql').PageBySlugDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment Gallery on GalleryComponent {\n        caption\n        images {\n            id\n        }\n    }\n"): typeof import('./graphql').GalleryFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment Hero on HeroComponent {\n        title\n        intro: text\n        image {\n            id\n        }\n        linkText\n        linkUrl\n    }\n"): typeof import('./graphql').HeroFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment HotelCard on Hotels {\n        id\n        editToken @include(if: $preview)\n        flatData {\n            name\n            slug\n            place\n            summary\n            priceFrom\n            photos {\n                id\n            }\n        }\n    }\n"): typeof import('./graphql').HotelCardFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment HotelList on HotelListComponent {\n        title\n        hotels {\n            ...HotelCard\n        }\n    }\n"): typeof import('./graphql').HotelListFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment LatestPosts on LatestPostsComponent {\n        title\n        count\n    }\n"): typeof import('./graphql').LatestPostsFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment PhotoNotes on PhotoNotesComponent {\n        title\n        photo\n    }\n"): typeof import('./graphql').PhotoNotesFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment Quote on QuoteComponent {\n        quote: text\n        source\n    }\n"): typeof import('./graphql').QuoteFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    fragment Text on TextComponent {\n        content: text {\n            text\n            contents {\n                ...HotelCard\n            }\n        }\n    }\n"): typeof import('./graphql').TextFragmentDoc;


export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}
