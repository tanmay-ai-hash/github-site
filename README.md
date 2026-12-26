# Tanmay Sahoo: portfolio

My portfolio: two web apps, a 3D game and a machine learning project.

**Live site: [tanmaysahoo.netlify.app](https://tanmaysahoo.netlify.app)**

Plain HTML, CSS and JavaScript, with no framework and no build step. The desktop site draws its particle scenes with [three.js](https://threejs.org).

## Two versions

| Folder | Who sees it |
|---|---|
| `index.html`, `css/`, `js/` | Computers and tablets |
| `mobile/` | Phones, sent there by a small script at the top of `index.html` |

Both share the words in `js/content.js` and the pictures in `assets/`, so one edit updates both.

## Run it

```
python -m http.server 8000
```

Then open http://localhost:8000. All paths are relative, so it also works from a subfolder or on GitHub Pages.

## Editing

- Words, links and project details: `js/content.js`
- Desktop look: `css/`, starting with `ui.css` and `glass.css`
- Phone look: `mobile/css/`
- After changing a file, raise its `?v=` number in `index.html` or `mobile/index.html` so browsers fetch the new one.

## Licence

MIT, see `LICENSE`. Some interface details are adapted from [Spell UI](https://spell.sh).
