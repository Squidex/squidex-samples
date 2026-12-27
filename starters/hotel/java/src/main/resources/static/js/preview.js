// Only loaded in the preview. The browser connects again automatically if the connection is lost.
const source = new EventSource('/api/preview/live');

let timer;

source.onmessage = () => {
    clearTimeout(timer);

    // Several contents are often changed together.
    timer = setTimeout(() => window.location.reload(), 200);
};
