import sharp from "sharp";

// Three times the largest mobile display size. Desktop keeps the full previews.
for (const name of ["ai-guard-signals", "cloud-nacre", "the-care-era"]) {
  await sharp(`public/images/work/${name}.webp`)
    .resize(216, 144)
    .webp({ quality: 85 })
    .toFile(`public/images/work/${name}-thumb.webp`);
}

await sharp("public/images/work/cloud-nacre.webp")
  .resize(1200, 630)
  .jpeg({ quality: 92, mozjpeg: true })
  .toFile("public/social/cloud.jpg");
