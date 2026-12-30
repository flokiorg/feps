> [!IMPORTANT]
> **This repository has moved to Flokicoin's own git server.**
> Development of `feps` now happens at
> `nostr://npub1lfwkfe3kt60wa3nqeysmwz3t7h7n3p0zpruqd7yzlqf500rnp68qxzkjuj/grasp.flokicoin.org/feps`,
> with its full history. This GitHub copy stays readable, but new changes, issues and pull requests go to the new home.
> To clone it: install [ngit](https://ngit.dev) and run `git clone nostr://npub1lfwkfe3kt60wa3nqeysmwz3t7h7n3p0zpruqd7yzlqf500rnp68qxzkjuj/grasp.flokicoin.org/feps`.

# FEPs: Fun Enhancement Possibilities

**FEP** stands for **Fun Enhancement Possibility**. 

FEPs are the blueprints, protocols, and playful prototypes shaping the next chapter of the internet under the **Web of Fun (WoF)** initiative. They exist to document ideas, standards, and open-source experiments aimed at taking back ownership of the web and building fair, decentralized digital experiences.

## The FEP Process

Anyone can write and submit a FEP. Right now, the process includes a minor manual check to prevent spam, which will eventually be replaced by a permissionless Proof-of-Work (PoW) system. 

Here is how to get your FEP published and discussed:

1. **Draft it:** Fork this repository and create a new Markdown file for your proposition. Name it according to the next available number (e.g., `12.md`).
2. **Open a PR:** Open a Pull Request (PR) to this repository (`flokiorg/feps`). 
3. **Share it:** Our community is on Nostr, the way in opens soon. See [docs.flokicoin.org/join](https://docs.flokicoin.org/join).
4. **Quick check:** A maintainer does a quick validity check (we are not judging the idea, just filtering spam).
5. **Discuss:** Until the community opens, discussion happens on your PR.

> **Note for Authors:** Once your FEP is live, you are responsible for answering questions on your PR and updating the spec as the idea evolves.


## Index

| FEP | Title | Status |
|-----|-------|--------|
| [FEP-00](fep-00.md) | Sharenote Protocol | Draft |
| [FEP-01](fep-01.md) | Zap Protocol | Draft |

## FEP Statuses

* **Draft:** The FEP is currently being written, reviewed, or actively discussed.
* **Active:** The FEP is considered a standard or a live experiment currently in use by the community.
* **Final:** The FEP is complete, successfully implemented, and no longer subject to major changes.
* **Obsolete:** The FEP has been superseded by a newer FEP or is no longer relevant.
* **Rejected:** The FEP was abandoned or deemed unworkable.


## FEP Structure

A good FEP should be concise, well-formatted, and easy to read. While we don't enforce a strict template, your Markdown file should generally include:

* **Title & Author:** At the very top.
* **Abstract:** A short, simple explanation of what the FEP does.
* **Motivation:** Why is this needed? What problem does it solve in the Web of Fun?
* **Specification:** The technical details, logic, or blueprints of how it works.
* **Implementation (Optional):** Links to any existing code or proof-of-concept.


## License

All FEPs submitted to this repository must be placed in the public domain or licensed under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) to ensure they remain free and open for anyone to build upon.
