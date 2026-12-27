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
    "\n    query PostBySlug($filter: String!, $preview: Boolean!) {\n        queryPostsContents(filter: $filter, top: 1) {\n            id\n            editToken @include(if: $preview)\n            flatData {\n                title\n                summary\n                category\n                published\n                cover { id }\n                author { flatData { name role } }\n                body {\n                    __typename\n                    ...Gallery\n                    ...HotelList\n                    ...PhotoNotes\n                    ...Quote\n                    ...Text\n                }\n            }\n        }\n    }\n": typeof types.PostBySlugDocument,
    "\n    query PageBySlug($filter: String!, $preview: Boolean!) {\n        queryPagesContents(filter: $filter, top: 1) {\n            id\n            editToken @include(if: $preview)\n            flatData {\n                title\n                description\n                sections {\n                    __typename\n                    ...Gallery\n                    ...Hero\n                    ...HotelList\n                    ...LatestPosts\n                    ...PhotoNotes\n                    ...Quote\n                    ...Text\n                }\n            }\n        }\n    }\n": typeof types.PageBySlugDocument,
    "fragment Gallery on GalleryComponent { caption images { id } }": typeof types.GalleryFragmentDoc,
    "fragment Hero on HeroComponent { title intro: text image { id } linkText linkUrl }": typeof types.HeroFragmentDoc,
    "fragment HotelCard on Hotels { id editToken @include(if: $preview) flatData { name slug place summary priceFrom photos { id } } }": typeof types.HotelCardFragmentDoc,
    "fragment HotelList on HotelListComponent { title hotels { ...HotelCard } }": typeof types.HotelListFragmentDoc,
    "fragment LatestPosts on LatestPostsComponent { title count }": typeof types.LatestPostsFragmentDoc,
    "fragment PhotoNotes on PhotoNotesComponent { title photo }": typeof types.PhotoNotesFragmentDoc,
    "fragment Quote on QuoteComponent { quote: text source }": typeof types.QuoteFragmentDoc,
    "fragment Text on TextComponent { content: text { text contents { ...HotelCard } } }": typeof types.TextFragmentDoc,
};
const documents: Documents = {
    "\n    query PostBySlug($filter: String!, $preview: Boolean!) {\n        queryPostsContents(filter: $filter, top: 1) {\n            id\n            editToken @include(if: $preview)\n            flatData {\n                title\n                summary\n                category\n                published\n                cover { id }\n                author { flatData { name role } }\n                body {\n                    __typename\n                    ...Gallery\n                    ...HotelList\n                    ...PhotoNotes\n                    ...Quote\n                    ...Text\n                }\n            }\n        }\n    }\n": types.PostBySlugDocument,
    "\n    query PageBySlug($filter: String!, $preview: Boolean!) {\n        queryPagesContents(filter: $filter, top: 1) {\n            id\n            editToken @include(if: $preview)\n            flatData {\n                title\n                description\n                sections {\n                    __typename\n                    ...Gallery\n                    ...Hero\n                    ...HotelList\n                    ...LatestPosts\n                    ...PhotoNotes\n                    ...Quote\n                    ...Text\n                }\n            }\n        }\n    }\n": types.PageBySlugDocument,
    "fragment Gallery on GalleryComponent { caption images { id } }": types.GalleryFragmentDoc,
    "fragment Hero on HeroComponent { title intro: text image { id } linkText linkUrl }": types.HeroFragmentDoc,
    "fragment HotelCard on Hotels { id editToken @include(if: $preview) flatData { name slug place summary priceFrom photos { id } } }": types.HotelCardFragmentDoc,
    "fragment HotelList on HotelListComponent { title hotels { ...HotelCard } }": types.HotelListFragmentDoc,
    "fragment LatestPosts on LatestPostsComponent { title count }": types.LatestPostsFragmentDoc,
    "fragment PhotoNotes on PhotoNotesComponent { title photo }": types.PhotoNotesFragmentDoc,
    "fragment Quote on QuoteComponent { quote: text source }": types.QuoteFragmentDoc,
    "fragment Text on TextComponent { content: text { text contents { ...HotelCard } } }": types.TextFragmentDoc,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query PostBySlug($filter: String!, $preview: Boolean!) {\n        queryPostsContents(filter: $filter, top: 1) {\n            id\n            editToken @include(if: $preview)\n            flatData {\n                title\n                summary\n                category\n                published\n                cover { id }\n                author { flatData { name role } }\n                body {\n                    __typename\n                    ...Gallery\n                    ...HotelList\n                    ...PhotoNotes\n                    ...Quote\n                    ...Text\n                }\n            }\n        }\n    }\n"): typeof import('./graphql').PostBySlugDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "\n    query PageBySlug($filter: String!, $preview: Boolean!) {\n        queryPagesContents(filter: $filter, top: 1) {\n            id\n            editToken @include(if: $preview)\n            flatData {\n                title\n                description\n                sections {\n                    __typename\n                    ...Gallery\n                    ...Hero\n                    ...HotelList\n                    ...LatestPosts\n                    ...PhotoNotes\n                    ...Quote\n                    ...Text\n                }\n            }\n        }\n    }\n"): typeof import('./graphql').PageBySlugDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "fragment Gallery on GalleryComponent { caption images { id } }"): typeof import('./graphql').GalleryFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "fragment Hero on HeroComponent { title intro: text image { id } linkText linkUrl }"): typeof import('./graphql').HeroFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "fragment HotelCard on Hotels { id editToken @include(if: $preview) flatData { name slug place summary priceFrom photos { id } } }"): typeof import('./graphql').HotelCardFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "fragment HotelList on HotelListComponent { title hotels { ...HotelCard } }"): typeof import('./graphql').HotelListFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "fragment LatestPosts on LatestPostsComponent { title count }"): typeof import('./graphql').LatestPostsFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "fragment PhotoNotes on PhotoNotesComponent { title photo }"): typeof import('./graphql').PhotoNotesFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "fragment Quote on QuoteComponent { quote: text source }"): typeof import('./graphql').QuoteFragmentDoc;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "fragment Text on TextComponent { content: text { text contents { ...HotelCard } } }"): typeof import('./graphql').TextFragmentDoc;


export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}
