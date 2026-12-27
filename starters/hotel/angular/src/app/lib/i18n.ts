export const LOCALES = ['en', 'de'] as const;

export type Locale = (typeof LOCALES)[number];

const en = {
    language: 'Deutsch',
    menu: { destinations: 'Destinations', hotels: 'Hotels', journal: 'Journal' },
    preview: { text: 'You see drafts.', exit: 'Leave preview' },
    notFound: { title: 'Nothing here', text: 'This page does not exist or has moved.', link: 'Go to the start page' },
    from: 'from',
    perNight: 'per night',
    hotels: {
        title: 'Hotels',
        intro: 'Three houses, each with its own habits.',
        amenity: 'Amenity',
        any: 'Any',
        maxPrice: 'Price per night',
        upTo: 'up to',
        apply: 'Show hotels',
        reset: 'Clear filters',
        empty: 'No hotel matches these filters. Try a higher price or another amenity.',
        rooms: 'Rooms',
        room: 'Room',
        size: 'Size',
        guests: 'Guests',
        price: 'Price per night',
        amenities: 'In the house',
        map: 'Show on the map',
        request: 'Request a stay',
        others: 'Other rooms',
    },
    destinations: {
        title: 'Destinations',
        intro: 'Where to find our houses, and what to read before you go.',
        path: 'Path',
        hotels: 'Hotels in',
        posts: 'Stories from',
        empty: 'We have no hotel here yet.',
    },
    offers: { title: 'Offers for this hotel', until: 'until' },
    reviews: {
        title: 'What guests say',
        count: { one: 'review', other: 'reviews' },
        stars: 'out of 5',
        empty: 'No reviews yet. Be the first.',
        write: 'Write a review',
        intro: 'We read every review before it appears here.',
        name: 'Name',
        rating: 'Rating',
        text: 'Your review',
        send: 'Send review',
        sending: 'Sending…',
        success: 'Thank you. Your review appears after we have read it.',
        failed: 'The review could not be sent. Please try again in a few minutes.',
        errors: {
            name: 'Enter your name.',
            rating: 'Choose 1 to 5 stars.',
            text: 'Enter 10 to 1000 characters without links.',
        },
    },
    booking: {
        title: 'Request a stay',
        intro: 'We answer within a day. Nothing is booked or charged yet.',
        name: 'Name',
        email: 'Email',
        arrival: 'Arrival',
        departure: 'Departure',
        guests: 'Guests',
        message: 'Anything we should know? (optional)',
        send: 'Send request',
        sending: 'Sending…',
        success: 'Request sent. We will answer by email within a day.',
        failed: 'The request could not be sent. Please try again in a few minutes.',
        errors: {
            name: 'Enter your name.',
            email: 'Enter a valid email address.',
            arrival: 'Choose a date from today on.',
            departure: 'Choose a date after the arrival.',
            guests: 'Enter 1 to 8 guests.',
        },
    },
    journal: {
        title: 'Journal',
        intro: 'Notes on places, design and food from our three houses.',
        search: 'Search the journal',
        searchButton: 'Search',
        all: 'All',
        empty: 'No post found. Try another word or category.',
        newer: 'Newer posts',
        older: 'Older posts',
        by: 'By',
        related: 'More in',
        feed: 'RSS feed',
    },
    categories: { design: 'Design', food: 'Food', places: 'Places' },
};

const de: typeof en = {
    language: 'English',
    menu: { destinations: 'Reiseziele', hotels: 'Hotels', journal: 'Journal' },
    preview: { text: 'Du siehst Entwürfe.', exit: 'Vorschau verlassen' },
    notFound: { title: 'Hier ist nichts', text: 'Diese Seite gibt es nicht oder nicht mehr.', link: 'Zur Startseite' },
    from: 'ab',
    perNight: 'pro Nacht',
    hotels: {
        title: 'Hotels',
        intro: 'Drei Häuser, jedes mit eigenen Gewohnheiten.',
        amenity: 'Ausstattung',
        any: 'Egal',
        maxPrice: 'Preis pro Nacht',
        upTo: 'bis',
        apply: 'Hotels anzeigen',
        reset: 'Filter löschen',
        empty: 'Kein Hotel passt zu diesen Filtern. Versuche einen höheren Preis oder eine andere Ausstattung.',
        rooms: 'Zimmer',
        room: 'Zimmer',
        size: 'Größe',
        guests: 'Gäste',
        price: 'Preis pro Nacht',
        amenities: 'Im Haus',
        map: 'Auf der Karte zeigen',
        request: 'Aufenthalt anfragen',
        others: 'Weitere Zimmer',
    },
    destinations: {
        title: 'Reiseziele',
        intro: 'Wo unsere Häuser sind und was man vor der Reise lesen kann.',
        path: 'Pfad',
        hotels: 'Hotels in',
        posts: 'Geschichten aus',
        empty: 'Hier haben wir noch kein Hotel.',
    },
    offers: { title: 'Angebote für dieses Hotel', until: 'bis' },
    reviews: {
        title: 'Was Gäste sagen',
        count: { one: 'Bewertung', other: 'Bewertungen' },
        stars: 'von 5',
        empty: 'Noch keine Bewertungen. Schreib die erste.',
        write: 'Bewertung schreiben',
        intro: 'Wir lesen jede Bewertung, bevor sie hier erscheint.',
        name: 'Name',
        rating: 'Sterne',
        text: 'Deine Bewertung',
        send: 'Bewertung senden',
        sending: 'Wird gesendet…',
        success: 'Danke. Deine Bewertung erscheint, sobald wir sie gelesen haben.',
        failed: 'Die Bewertung konnte nicht gesendet werden. Bitte versuche es in ein paar Minuten noch einmal.',
        errors: {
            name: 'Gib deinen Namen ein.',
            rating: 'Wähle 1 bis 5 Sterne.',
            text: 'Gib 10 bis 1000 Zeichen ohne Links ein.',
        },
    },
    booking: {
        title: 'Aufenthalt anfragen',
        intro: 'Wir antworten innerhalb eines Tages. Es wird noch nichts gebucht oder berechnet.',
        name: 'Name',
        email: 'E-Mail',
        arrival: 'Anreise',
        departure: 'Abreise',
        guests: 'Gäste',
        message: 'Was sollten wir wissen? (optional)',
        send: 'Anfrage senden',
        sending: 'Wird gesendet…',
        success: 'Anfrage gesendet. Wir antworten innerhalb eines Tages per E-Mail.',
        failed: 'Die Anfrage konnte nicht gesendet werden. Bitte versuche es in ein paar Minuten noch einmal.',
        errors: {
            name: 'Gib deinen Namen ein.',
            email: 'Gib eine gültige E-Mail-Adresse ein.',
            arrival: 'Wähle ein Datum ab heute.',
            departure: 'Wähle ein Datum nach der Anreise.',
            guests: 'Gib 1 bis 8 Gäste ein.',
        },
    },
    journal: {
        title: 'Journal',
        intro: 'Notizen über Orte, Gestaltung und Essen aus unseren drei Häusern.',
        search: 'Journal durchsuchen',
        searchButton: 'Suchen',
        all: 'Alle',
        empty: 'Kein Beitrag gefunden. Versuche ein anderes Wort oder eine andere Kategorie.',
        newer: 'Neuere Beiträge',
        older: 'Ältere Beiträge',
        by: 'Von',
        related: 'Mehr aus',
        feed: 'RSS-Feed',
    },
    categories: { design: 'Gestaltung', food: 'Essen', places: 'Orte' },
};

export type Messages = typeof en;

export type Category = keyof Messages['categories'];

export function getMessages(locale: Locale): Messages {
    return locale === 'de' ? de : en;
}

export function toLocale(value?: string): Locale {
    return LOCALES.find(x => x === value) ?? 'en';
}

export function formatPrice(value: number, locale: Locale) {
    return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value);
}

export function formatDate(value: string, locale: Locale) {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(value));
}

export function formatRating(value: number, locale: Locale) {
    return new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value);
}

export function redirectToLocale() {
    const { hash, pathname, search } = window.location;

    if (LOCALES.some(x => pathname === `/${x}` || pathname.startsWith(`/${x}/`))) {
        return;
    }

    const locale = navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en';

    window.history.replaceState(null, '', `/${locale}${pathname === '/' ? '' : pathname}${search}${hash}`);
}
