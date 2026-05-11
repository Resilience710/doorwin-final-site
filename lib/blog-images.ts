type InlineImageOptions = {
  title?: string;
  middleImage?: string;
  endImage?: string;
};

function buildInlineImageBlock(src: string, alt: string) {
  return [
    "<BlogInlineImage",
    `  src={${JSON.stringify(src)}}`,
    `  alt={${JSON.stringify(alt)}}`,
    "/>",
  ].join("\n");
}

function isHeadingLine(line: string) {
  return /^#{2,4}\s+/.test(line.trim());
}

function isBoundaryLine(line: string) {
  return line.trim() === "";
}

function pickInsertionIndex(
  candidates: number[],
  preferredIndex: number,
  minIndex: number,
  maxIndex: number
) {
  const filtered = candidates.filter(
    (candidate) => candidate >= minIndex && candidate <= maxIndex
  );

  if (filtered.length === 0) {
    return Math.max(minIndex, Math.min(preferredIndex, maxIndex));
  }

  return filtered.reduce((best, current) => {
    return Math.abs(current - preferredIndex) < Math.abs(best - preferredIndex)
      ? current
      : best;
  });
}

export function isRenderableBlogImage(src?: string | null) {
  return Boolean(
    src &&
      !src.includes("default") &&
      (src.startsWith("/") || src.startsWith("http"))
  );
}

export function injectInlineBlogImages(
  source: string,
  { title = "Blog image", middleImage, endImage }: InlineImageOptions = {}
) {
  const middle = isRenderableBlogImage(middleImage) ? middleImage : "";
  const end = isRenderableBlogImage(endImage) ? endImage : "";

  if (!middle && !end) {
    return source;
  }

  const lines = source.split(/\r?\n/);
  const candidates = lines.reduce<number[]>((all, line, index) => {
    if (isHeadingLine(line) || isBoundaryLine(line)) {
      all.push(index);
    }
    return all;
  }, []);

  const insertions: Array<{ index: number; block: string }> = [];
  const totalLines = lines.length;
  const safeEndIndex = Math.max(3, totalLines - 3);

  if (middle) {
    const middleIndex = pickInsertionIndex(
      candidates,
      Math.floor(totalLines * 0.5),
      3,
      Math.max(3, Math.floor(totalLines * 0.7))
    );

    insertions.push({
      index: middleIndex,
      block: buildInlineImageBlock(middle, `${title} orta gorseli`),
    });
  }

  if (end) {
    const previousIndex =
      insertions.length > 0 ? insertions[insertions.length - 1].index + 4 : 3;
    const endIndex = pickInsertionIndex(
      candidates,
      Math.floor(totalLines * 0.8),
      previousIndex,
      safeEndIndex
    );

    insertions.push({
      index: endIndex,
      block: buildInlineImageBlock(end, `${title} alt gorseli`),
    });
  }

  const output = [...lines];

  insertions
    .sort((a, b) => b.index - a.index)
    .forEach(({ index, block }) => {
      output.splice(index, 0, "", block, "");
    });

  return output.join("\n");
}
