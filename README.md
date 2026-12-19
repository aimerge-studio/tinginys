# Tinginys

[Live site](https://aimerge-studio.github.io/tinginys/) · [Source code](https://github.com/aimerge-studio/tinginys)

A tiny Lithuanian website about the no-bake biscuit, cocoa and condensed-milk dessert. It has a generated, sliceable cut face, a practical batch calculator, six levels of lazy instructions and reviews from witnesses that cannot be trusted.

Nothing is sold, tracked or baked. The site is plain HTML, CSS and JavaScript: no framework, build step, dependencies, cookies or external assets.

## Run

Open `index.html` in a browser, or serve this directory with any static server, for example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`. All site URLs are relative, so it also works from a sub-path.

Run the calculator tests with [Bun](https://bun.sh):

```sh
bun test
```

## Add a joke review

Edit the `review-list` block in `index.html`. Copy an existing `blockquote`, replace the quote and its `cite`, and invent a clearly impossible reviewer: a kitchen object, a pet, an abstract plan or the dessert itself. Do not use real people, customer claims, brands, ratings or review structured data. Keep the line `Atsiliepimai išgalvoti. Sofa tikra.`

## Licence

Code and original text are available under the [MIT License](LICENSE). The linked recipe sources retain their own content and licences.
