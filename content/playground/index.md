---
title: Playground
description: Write and run small Protos programs in your browser, without installing anything.
---

# Playground

Edit the program and run it. Nothing to install.

```protos
animal: {
    alive: true

    speak: () => {
        print(name)
    }
}

dog: animal {
    name: "Rex"
}

dog.speak()
print(dog.alive)
```

> The editor needs JavaScript. Without it, copy the program and
> [run it with your own copy of Protos](/learn/getting-started/).

## Limits

- A program runs for at most 5 seconds and its output is cut at 32 KiB per
  stream. Standard output is shown first, followed by errors.
- Programs have no files, network, clock or access to other programs, and no
  input.
- Each run starts from nothing. Programs are not saved, so keep your own copy.
- One program runs at a time. If the playground is busy, try again in a few
  seconds.

Do not paste passwords or other private data into a program: it is sent to the
project's server to run.

To go further, follow the [tutorials](/learn/tutorials/) or
[install Protos](/learn/getting-started/).
