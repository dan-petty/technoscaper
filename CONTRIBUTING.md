# Contribute to Technoscaper

You can help without code: [report a wrong fact](https://github.com/dan-petty/technoscaper/issues/new?template=wrong-fact.yml) or [suggest a technology](https://github.com/dan-petty/technoscaper/issues/new?template=technology.yml).

For a large change, such as a new scene, open an issue first. Then we can agree on the idea before you do the work.

## Rules for facts

- **Each fact has a source.** Use the maker, a standard, a museum, a scientific paper or a public record. If there is none, use Wikipedia or the press, and name it as the source.
- **Open the source and read it.** Do not take a fact from memory, from a search result or from an AI answer.
- **Do not guess.** If no source gives a number, leave the number out.
- **Say who says it.** If only the company makes a claim, the text must say so.
- **Write in your own words.** Do not copy sentences from the source.
- **Check the license of data and pictures.** A data set needs a license that lets us publish it. `SOURCES.md` lists the present ones.
- **Protect infrastructure.** Give the city of a site, and not its exact place. Do not describe weak points.
- **Use simple American English.** Write short sentences that a person outside the field can understand.

## Start on your computer

You need Git and a current version of Node.js. There is nothing to install and no build step.

```sh
git clone https://github.com/dan-petty/technoscaper.git
cd technoscaper
node tools/serve.mjs
```

Then open `http://localhost:8000`.

You can also open the folder in its dev container, for example with Docker and VS Code. It has Node.js, Python with uv, and Podman for `tools/shot.sh` and `tools/pair.sh`, which take pictures of the page. The dev container has full rights on your Docker host, because Podman starts containers in it. So open only a copy that you trust.

## Add a technology

1. Choose the file of its group in `data/tech/`, for example `wired.json`.
2. Copy an entry of `items` that is similar, and give it a new `id`. Use small letters and hyphens.
3. Add your sources at the end of `refs` in the same file. A number in `ref` or `refs` is the position of a source in that list, and the first one is 0. Do not put a source between the old ones, because that moves all the numbers after it.
4. Connect it in `links`: what came earlier and later, what it is made of, and what uses it. Check each `id` there, because the page leaves out an unknown one without a message.
5. If you can, add a model in `src/parts/tech/`. Without one, the page shows a plain box. That is good enough for a first pull request.

Then open `http://localhost:8000/#tech-flyer-your-id`.

## Add a machine

1. Write the model in `src/parts/your-id.js`. Copy a machine of a similar size, for example `modem.js`. Use the real dimensions, and put their sources in `meta`.
2. Add its name to `src/parts/index.js`.
3. Write `data/parts/your-id.json`: for each part, why it is there, a fact, and the sources.
4. If the machine shows a technology of the site, connect the two in `ABOUT` in `src/core/doors.js`.

Then open `http://localhost:8000/#assembly-flyer-your-id`.

## Add a tour

Add it to `data/tours.json`. Each stop has the address of a drawing, such as `assembly:cray`, and a text of 40 to 170 letters. Use only facts that the drawing or its technology page shows with a source.

## Before you open a pull request

Some files are made from others. Write them again after a change of the data or of an `import`:

```sh
for t in companies sources ways preload search; do node "tools/$t.mjs"; done
```

If you added a diagram or changed its text, also run `node tools/plans.mjs`. It finds the best way to draw it. This takes up to a minute for one diagram.

Run the tests:

```sh
node --test "src/**/*.test.mjs" "tools/**/*.test.mjs"
```

After a new technology, one test asks for the new number of technologies in `README.md` and `index.html`. Change it by hand.

Look at your change in at least two styles, for example "Engraving" and "Flat", and also in a narrow window. If you can, add a picture of it to the pull request. The button "Save PNG" makes one.

In the pull request, tell what you changed, what you checked, and what you did not check. One change for each pull request is best.

## License

You agree that your code gets the [MIT license](LICENSE). Data keeps the license of its source.
