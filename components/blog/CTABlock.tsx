import { AppleIcon, PlayStoreIcon } from "@/components/icons";

type Props = {
  title: string;
  description: string;
  buttonText: string;
  buttonUrl: string;
};

export default function CTABlock({
  title,
  description,
  buttonText,
  buttonUrl,
}: Props) {
  return (
    <div className="my-10 rounded-[16px] bg-gradient-to-br from-orange via-orange-light to-blue p-8 md:p-10 text-center relative overflow-hidden not-prose">
      <div className="relative z-[1]">
        <h3 className="text-xl md:text-2xl font-display font-bold text-white mb-3">
          {title}
        </h3>
        <p className="text-white/85 mb-6 max-w-lg mx-auto text-sm leading-relaxed">
          {description}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <a
            href={buttonUrl}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-[12px] bg-white text-navy font-bold text-sm hover:-translate-y-0.5 hover:shadow-lg transition-all no-underline"
          >
            {buttonText}
          </a>
          <div className="flex gap-2">
            <a
              href="#"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-[12px] border border-white/30 text-white font-semibold text-sm hover:bg-white/10 transition-all no-underline"
            >
              <AppleIcon /> iOS
            </a>
            <a
              href="#"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-[12px] border border-white/30 text-white font-semibold text-sm hover:bg-white/10 transition-all no-underline"
            >
              <PlayStoreIcon /> Android
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
