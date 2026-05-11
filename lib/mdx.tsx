import { compile, run } from "@mdx-js/mdx";
import * as jsxRuntime from "react/jsx-runtime";
import { Fragment } from "react";
import Image from "next/image";
import CostTable from "@/components/blog/CostTable";
import CTABlock from "@/components/blog/CTABlock";
import { injectInlineBlogImages, isRenderableBlogImage } from "@/lib/blog-images";

function BlogInlineImage({ src, alt }: { src: string; alt: string }) {
  if (!isRenderableBlogImage(src)) {
    return null;
  }

  return (
    <figure className="my-10 overflow-hidden rounded-[20px] border border-gray-200 bg-white shadow-sm">
      <div className="relative aspect-[16/9] w-full">
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 896px"
          quality={88}
        />
      </div>
    </figure>
  );
}

const components = {
  CostTable,
  CTABlock,
  BlogInlineImage,
  h2: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h2
      className="text-2xl font-display font-bold text-navy mt-10 mb-4"
      {...props}
    />
  ),
  h3: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h3
      className="text-xl font-display font-semibold text-navy mt-8 mb-3"
      {...props}
    />
  ),
  h4: (props: React.HTMLAttributes<HTMLHeadingElement>) => (
    <h4
      className="text-lg font-display font-semibold text-navy mt-6 mb-2"
      {...props}
    />
  ),
  p: (props: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p className="mb-4 leading-[1.8] text-gray-700" {...props} />
  ),
  ul: (props: React.HTMLAttributes<HTMLUListElement>) => (
    <ul className="mb-4 pl-6 space-y-2 list-disc text-gray-700" {...props} />
  ),
  ol: (props: React.HTMLAttributes<HTMLOListElement>) => (
    <ol className="mb-4 pl-6 space-y-2 list-decimal text-gray-700" {...props} />
  ),
  li: (props: React.HTMLAttributes<HTMLLIElement>) => (
    <li className="leading-[1.7]" {...props} />
  ),
  blockquote: (props: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      className="border-l-4 border-orange pl-5 py-2 my-6 bg-orange/[0.04] rounded-r-lg italic text-gray-600"
      {...props}
    />
  ),
  strong: (props: React.HTMLAttributes<HTMLElement>) => (
    <strong className="font-bold text-navy" {...props} />
  ),
  a: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a className="text-orange font-medium hover:underline" {...props} />
  ),
  hr: () => <hr className="my-8 border-gray-200" />,
};

type RenderMdxOptions = {
  title?: string;
  middleImage?: string;
  endImage?: string;
};

export async function renderMDX(source: string, options?: RenderMdxOptions) {
  const compiled = await compile(injectInlineBlogImages(source, options), {
    outputFormat: "function-body",
  });

  const { default: MDXContent } = await run(String(compiled), {
    Fragment,
    jsx: (jsxRuntime as Record<string, unknown>).jsx as typeof jsxRuntime.jsx,
    jsxs: (jsxRuntime as Record<string, unknown>).jsxs as typeof jsxRuntime.jsxs,
    baseUrl: import.meta.url,
  });

  return <MDXContent components={components} />;
}
