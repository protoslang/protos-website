---
title: License FAQ
description: What the Protos license (APL-1.0) means when you use Protos, sell software built with it, host a service, or modify and redistribute the runtime.
---

# License FAQ

Protos is licensed under the Adaptive Public License 1.0 (APL-1.0), an
open-source license [approved by the OSI](https://opensource.org/license/APL-1.0).

**You can use Protos for free, including commercially, and license your own
independent software however you like. If you distribute Protos itself, modified
or not, that Protos portion stays under the APL and its source must be
available.**

> This page is informational. It is not legal advice and does not add to or
> change the license. The [Protos LICENSE.TXT](https://github.com/protoslang/protos/blob/main/LICENSE.TXT)
> governs, including its completed Exhibit A. The APL is adaptive: other
> projects can fill in different terms, so read the Protos copy rather than a
> generic one.

## At a glance

| What you do | What the license asks |
|---|---|
| Run Protos, at work or at home | No source publication |
| Sell or ship your own independent program, without Protos in the package | Your program uses the license you choose |
| Modify Protos and use it only inside your organization | No source publication |
| Host a service that runs on Protos, without giving anyone a copy of Protos | No source publication |
| Ship an unmodified Protos runtime, alone or inside a product | Include the license and notices, and provide the Protos source |
| Ship a modified Protos runtime | The same, plus make your Protos changes public |

"Protos" here means the material covered by the license, called the *Licensed
Work*: the runtime and the other code and documentation distributed under it,
or any portion of them. Some third-party data in the repository has its own
terms, listed in the
[third-party notices](https://github.com/protoslang/protos/blob/main/THIRD_PARTY_NOTICES.md).

## Building software with Protos

### Can I use Protos commercially?

Yes. The copyright license is worldwide, royalty-free and non-exclusive, and it
does not exclude commercial use (Section 2.1).

### Does my program have to be open source?

Not because it is written in Protos. Compiling or running a program with Protos
does not by itself put that program under the APL.

*Example:* you write an invoicing application in Protos and sell it under a
proprietary license. Your customers install Protos themselves. Your source can
stay private.

Protos code that you copy into your program, such as part of a standard library
module, remains covered by the APL.

### Can I sell proprietary modules or plugins?

Yes, if they are *Independent Modules*. The APL does not apply to those, and you
can license them separately (Section 3.6). Under Section 1.7, a module is not
independent if any of these is true:

- it is derived from or copied from Protos;
- it is embedded in Protos;
- Protos includes it by reference other than through a function call or a class
  reference; or
- it has to be placed, in whole or in part, in a directory that contains
  Protos's own files.

*Example:* a separately written package that a program imports and calls, kept
in its own directory, is the kind of module this definition is aimed at. A
patched copy of a standard library module is not.

## Using Protos inside an organization

### Do I have to publish my internal changes to Protos?

No. You can modify Protos for use within your own corporation or organization
without distributing the changes (Section 3.5).

*Example:* your team patches the runtime to add diagnostics and runs it on
company machines. You do not have to publish the patch.

If you later give the modified version to a third party, the distribution
obligations below apply. Protos selects the broadest definition of that term in
Exhibit A, Part 4: "any third party". The optional exceptions for parent,
subsidiary and affiliated companies are not selected, so do not assume that
sharing a modified runtime with another company in your group is internal use.

### Can I run a hosted service on Protos?

Yes, including a paid one. The source obligations in Section 3 attach to
distributing the Licensed Work. The APL has no separate clause that requires
source publication because users interact with a service over a network.

*Example:* customers use your web application, which runs on a Protos runtime you
modified. They receive web pages, not the runtime, so operating the service does
not by itself require you to publish your changes.

Giving customers a copy of the runtime is different. An on-premises edition, a
downloadable container image or a desktop client that contains Protos is a
distribution of Protos.

## Distributing Protos

### Can I bundle Protos with my product?

Yes. The license calls a combination of Protos and code under other terms a
*Larger Work* and lets you distribute it as one or more products (Section 3.7).
Your independent code keeps its own license. You must meet the APL's
requirements for the Protos portion, **even if you did not modify it**:

- **License:** include a complete copy, with Exhibit A and the Supplement File
  if there is one, prominently in a file called `license.txt` (Section 3.1).
- **Notice:** keep the Exhibit A, Part 5 notice in source files, and make it
  viewable to users of an executable (Sections 3.1 and 3.4).
- **Source for executables:** either deliver the Protos source with the
  executable, or include a written offer, valid for at least 36 months, to
  provide it for no more than the cost of distribution (Section 3.2).

"Source" includes interface definition files and the scripts that control
compilation and installation (Section 1.16).

*Example:* you sell a desktop application with an unmodified Protos runtime in
its installer. The application can be proprietary. The installer also carries
the Protos license and notice, plus the matching Protos source or the written
offer.

The way you package things does not remove these obligations. Whether a
particular form of embedding leaves your code independent depends on the
license's definitions and your facts. If that boundary matters to your product,
get legal advice.

### What if I distribute a modified Protos?

Everything in the previous answer applies, and your changes to Protos become
part of the Licensed Work. You must also make your modified version publicly
available by electronic means for at least 12 months. That period starts within
a reasonable time after you create it, and no later than 60 days after you first
distribute it (Section 3.1). Each source file must carry the license notice
(Section 3.4).

*Example:* you add an optimization to the runtime and ship it inside a device.
The source of your modified Protos must be available under the APL. An
independent application on the same device can keep its own license.

You do not have to submit your changes to the Protos project, although
contributions are welcome.

### Can I charge money?

You can charge for your own software, and for support, warranty or similar
services you offer in your own name. Distribution of the Protos portion itself
must be royalty-free: you can charge no more than the cost of physically
distributing it (Sections 3.3 and 4.1).

If you include Protos in a commercial product, also read Section 4.2. It
requires you to indemnify other distributors and contributors against certain
third-party claims caused by your own acts or omissions.

## Patents and contributions

### Does the license cover patents?

Yes. Protos selects the patent terms in Exhibit A, Part 6. They grant patent
licenses from the initial contributor and, for what they distribute, from
subsequent contributors and distributors. The grants have limits, and starting
software patent litigation against another recipient can end the licenses that
recipient granted you.

### What happens to code I contribute?

Accepted contributions become part of the Protos codebase and are distributed
under its license. Make sure you have the right to submit them, and read the
[contribution guide](https://github.com/protoslang/protos/blob/main/CONTRIBUTING.md#licensing).

## Why this license?

The project wanted changes to Protos to stay open when they are distributed,
without deciding the license of software written in Protos. That is a limited
form of copyleft. [Why Protos uses APL-1.0](https://github.com/protoslang/protos-project-docs/blob/main/docs/project/governance/LICENSING_RATIONALE.md)
explains the goals and the alternatives considered.

## Read the license

- [Protos LICENSE.TXT](https://github.com/protoslang/protos/blob/main/LICENSE.TXT),
  the authoritative text. Sections 3.1 to 3.7 cover distribution, internal use,
  independent modules and larger works. Exhibit A holds the choices specific to
  Protos, including Spain as the governing jurisdiction.
- [APL-1.0 at the Open Source Initiative](https://opensource.org/license/APL-1.0),
  the generic template.
