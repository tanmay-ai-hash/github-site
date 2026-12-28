# Tanmay Sahoo: portfolio

My personal portfolio: two web apps, a 3D game and a machine learning project.

**Live site: [tanmaysahoo.me](https://tanmaysahoo.me)**

![The Emberhold city at dusk](assets/emberhold/city-dusk.webp)

## Projects on the site

| Project | What it is | Built with |
|---|---|---|
| [DevFolio](https://github.com/tanmay-ai-hash/devfolio) | Turns a PDF résumé into a portfolio website | Python, FastAPI, SQLite |
| [EcoBit](https://github.com/tanmay-ai-hash/EcoBit) | Gamified environmental learning | Python, Flask, SQLite |
| [Emberhold](https://github.com/tanmay-ai-hash/emberhold) | 3D frozen-city survival game prototype | Claude Code, Godot, Blender |
| Titanic | Survival prediction with logistic regression | Plain JavaScript |

## Features

- Separate layouts for computers and phones
- Particle scenes drawn with [three.js](https://threejs.org)
- A short Recruiter view with skills, résumé and contact links
- All text in one file, `js/content.js`
- No framework and no build step

## Run it

```
git clone https://github.com/tanmay-ai-hash/portfolio-site.git
cd portfolio-site
python -m http.server 8000
```

Then open http://localhost:8000.

## Structure

| Path | Contents |
|---|---|
| `index.html`, `css/`, `js/` | Site for computers and tablets |
| `mobile/` | Site for phones, reached by a small script at the top of `index.html` |
| `js/content.js` | Words and links, shared by both |
| `assets/` | Screenshots, film and résumé, shared by both |

## Editing

- Words, links and project details: `js/content.js`
- Desktop look: `css/`, starting with `ui.css` and `glass.css`
- Phone look: `mobile/css/`
- After changing a file, raise its `?v=` number in `index.html` or `mobile/index.html` so browsers fetch the new one.

## Licence

MIT, see [LICENSE](LICENSE). Some interface details are adapted from [Spell UI](https://spell.sh).
