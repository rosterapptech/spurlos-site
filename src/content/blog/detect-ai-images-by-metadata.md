---
title: 'Is this image AI? What metadata reveals about ChatGPT, Midjourney and others'
description: 'Many AI images carry clues about their origin in the file: a C2PA record, the prompt or a declared source type. How to read them and how far you can trust them.'
pubDate: '2026-12-16'
lang: 'en'
translationKey: 'ki-bild-metadaten'
tags: ['ai', 'metadata', 'photos', 'how-to']
faq:
  - q: 'Do ChatGPT images contain metadata?'
    a: 'Yes. According to its help pages, OpenAI embeds C2PA metadata in generated images and adds the invisible SynthID watermark. The metadata can be lost when an image is shared or converted, while the watermark is designed to last longer.'
  - q: 'Is an image without AI metadata real?'
    a: 'You cannot conclude that. A screenshot, a conversion or an upload to a social network is often enough to remove the information.'
  - q: 'What is C2PA?'
    a: 'An open standard for recording where content comes from. The file contains a signed log of what it was created and edited with. Real cameras and photo editors use C2PA too, so a record alone does not mean “AI”.'
  - q: 'Is the prompt stored in the image?'
    a: 'With some programs, yes. Stable Diffusion interfaces and ComfyUI write the prompt and settings into the PNG file by default. Anyone who passes on the original file passes on both.'
---

You often cannot tell from looking at an image whether AI made it. The file sometimes says so anyway. Many generators record how the image was created, and some store the entire prompt.

You need the original file to check. Open it in the [EXIF viewer](/en/exif-viewer/) and look for the group “AI and provenance”. The image is not uploaded.

## The clues you may find

**A C2PA record.** A signed log inside the file, often called “Content Credentials”. OpenAI, Adobe and other companies use it. It can state which program generated or edited the image.

**The declared source type.** The IPTC standard has a field for the kind of source. If it says `trainedAlgorithmicMedia`, the program itself has labelled the image as AI-generated.

**Prompt and settings.** Stable Diffusion interfaces often save a field called `parameters` in PNG files, with the prompt, model and seed. ComfyUI stores the entire process under `prompt` and `workflow`.

**Software and description.** Sometimes the name of the generator or part of the prompt sits in the ordinary fields for software, title or description.

## How to check an image

1. Get the original file. A screenshot or a picture saved from a chat has usually lost the information.
2. Open it in the [EXIF viewer](/en/exif-viewer/).
3. If you find a C2PA record, check it with a tool that also validates the signature. For OpenAI images there is openai.com/verify. You upload the image there, so do not use it for anything private.

The EXIF viewer shows that a record exists and which well-known names it contains. It does not check whether the signature is valid.

## What a finding means

| Finding | How to read it |
| --- | --- |
| Prompt or `parameters` in a PNG | Strong hint of AI, but it can be added afterwards. |
| `trainedAlgorithmicMedia` | The program labels the image as AI-generated. |
| C2PA with a valid signature | The most reliable statement of origin. It can also come from a camera. |
| Camera model, lens, exposure | Suggests a photo, but is easy to fake. |
| Nothing found | No conclusion possible. |

The last row matters most. Metadata disappears easily: when converting a file, taking a screenshot or uploading to many networks. Its absence means neither “real” nor “fake”.

## Why there are watermarks as well

Because metadata is so easily lost, companies also put watermarks into the image itself. SynthID hides them invisibly in the pixels. According to OpenAI, they can survive light edits, crops and screenshots. You will not see such a watermark in the metadata, and it stays in place when you remove the metadata.

## If you share AI images yourself

A prompt can reveal more than you intended: client names, unpublished ideas, how your workflow is built. Check before you send. The EXIF viewer can save a copy without that data.

This also removes the record of origin. So if it matters to the people seeing the image, tell them it was made with AI. In some places, such as advertising or platforms with their own rules, a label may be required.

## In short

Metadata can show that an image came from AI. It can never show the opposite. If you want to know what else images contain, read [What is metadata?](/en/blog/what-is-metadata/). To find out where a real photo was taken, follow [this guide](/en/blog/find-location-of-photo/).
