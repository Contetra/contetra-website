"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import { Highlighter } from "@/components/ui/highlighter";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface Testimonial {
  name: string;
  designation?: string;
  organization?: string;
  vertical?: string;
  industry?: string;
  videoId: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: "Payal Maisheri",
    designation: "CFO",
    organization: "Veefin",
    vertical: "Tech Accounting",
    videoId: "KG77Qng1Tao",
  },
  {
    name: "Sanjay Kangne",
    designation: "CFO",
    organization: "Vtrans",
    vertical: "Digital Transformation",
    industry: "Logistics",
    videoId: "Lh3wLV8Tl5M",
  },
  {
    name: "Vishal Madlani",
    designation: "Founder",
    organization: "Apex Vitals",
    vertical: "FP&A",
    videoId: "SNLm3XtS3Lo",
  },
  {
    name: "Shobha",
    designation: "VP IT",
    organization: "NeoLiv",
    vertical: "Digital Transformation",
    industry: "Real Estate",
    videoId: "qj--1ECk_gA",
  },
  {
    name: "Kurush Pithawala",
    designation: "Associate Director",
    organization: "IMCD",
    vertical: "Tech Accounting",
    videoId: "y0Jq9crwYj8",
  },
  {
    name: "Rohit Sachdeva",
    designation: "Director",
    organization: "Shri Jagdamba Dyeing Mills",
    vertical: "FP&A",
    videoId: "GejnZgWWloc",
  },
  {
    name: "Praful Tulsankar",
    designation: "Deputy Head of Finance",
    organization: "CEVA Logistics",
    vertical: "Digital Transformation",
    industry: "Logistics",
    videoId: "h0pk2-sCr2w",
  },
  {
    name: "Mangesh Nagle",
    designation: "Founder & MD",
    organization: "Pragati Switchgears",
    vertical: "FP&A",
    industry: "Manufacturing",
    videoId: "aHfK7YreZpc",
  },
  {
    name: "Sairabh Rane",
    organization: "Chubby Electricals",
    vertical: "FP&A",
    industry: "Manufacturing",
    videoId: "--dbwiBZY0U",
  },
  {
    name: "Pankaj Mordani",
    organization: "Finance Gurukul",
    videoId: "vM8sLr3-A-0",
  },
];

export function TestimonialSlider() {
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [playingId, setPlayingId] = useState<string | null>(null);

  return (
    <section className="overflow-hidden py-16 sm:py-20">
      <Carousel
        opts={{ align: "start", loop: false }}
        setApi={setCarouselApi}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <ScrollReveal>
              <span className="text-[12px] font-semibold tracking-[0.12em] uppercase text-contetra-blue">
                Client Stories
              </span>
              <h2 className="mt-2 font-heading text-3xl font-bold text-brand-blue sm:text-4xl">
                What our clients say
              </h2>
              <p className="mt-3 max-w-xl text-[15px] leading-[1.5em] text-[#666666]">
                Hear directly from the finance leaders and founders we work
                with.
              </p>
            </ScrollReveal>
            <NavButtons carouselApi={carouselApi} />
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-7xl">
          <CarouselContent className="cursor-grab py-3 pl-4 pr-4 active:cursor-grabbing sm:pl-6 lg:pl-8">
            {TESTIMONIALS.map((t, index) => (
              <CarouselItem
                key={t.videoId}
                className="basis-[290px] shrink-0 sm:basis-[360px]"
              >
                <ScrollReveal delay={index * 0.05} className="h-full">
                  <TestimonialCard
                    testimonial={t}
                    playing={playingId === t.videoId}
                    onPlay={() => setPlayingId(t.videoId)}
                  />
                </ScrollReveal>
              </CarouselItem>
            ))}
          </CarouselContent>
        </div>
      </Carousel>
    </section>
  );
}

function TestimonialCard({
  testimonial: t,
  playing,
  onPlay,
}: {
  testimonial: Testimonial;
  playing: boolean;
  onPlay: () => void;
}) {
  const subtitle = [t.designation, t.organization].filter(Boolean).join(", ");
  const tags = [t.vertical, t.industry].filter(Boolean) as string[];

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-[0_0_10px_rgba(118,118,118,0.15)]">
      <div className="relative aspect-video w-full bg-black">
        {playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${t.videoId}?autoplay=1&rel=0`}
            title={`${t.name} testimonial`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={onPlay}
            aria-label={`Play ${t.name} testimonial`}
            className=" group absolute inset-0 h-full w-full"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${t.videoId}/hqdefault.jpg`}
              alt={`${t.name} testimonial video thumbnail`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-black/20 transition-colors duration-300 group-hover:bg-black/10" />
            <span className="absolute left-1/2 top-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#FF9800] text-white shadow-lg transition-transform duration-300 group-hover:scale-110">
              <Play size={22} fill="currentColor" />
            </span>
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div>
          <h3 className="text-[16px] font-semibold text-[#222222]">{t.name}</h3>
          {subtitle && (
            <p className="mt-0.5 text-[13px] text-[#666666]">{subtitle}</p>
          )}
        </div>
        {tags.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-2 pt-1">
            {tags.map((tag) => (
              <span
                key={tag}
                className="w-fit rounded-[6px] bg-contetra-blue px-2 py-1 text-[11px] font-medium text-white"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function NavButtons({ carouselApi }: { carouselApi: CarouselApi }) {
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  useEffect(() => {
    if (!carouselApi) return;
    const onSelect = (api: NonNullable<CarouselApi>) => {
      setCanScrollPrev(api.canScrollPrev());
      setCanScrollNext(api.canScrollNext());
    };
    onSelect(carouselApi);
    carouselApi.on("select", onSelect);
    carouselApi.on("reInit", onSelect);
    return () => {
      carouselApi.off("select", onSelect);
      carouselApi.off("reInit", onSelect);
    };
  }, [carouselApi]);

  return (
    <div className="flex gap-10">
      <button
        type="button"
        aria-label="Previous testimonial"
        disabled={!canScrollPrev}
        onClick={() => carouselApi?.scrollPrev()}
        className=" cursor-pointer disabled:cursor-not-allowed disabled:opacity-30"
      >
        <Highlighter padding={10} action="circle" color="#FF9800">
          <ArrowLeft size={18} className="text-[#FF9800]" />
        </Highlighter>
      </button>
      <button
        type="button"
        aria-label="Next testimonial"
        disabled={!canScrollNext}
        onClick={() => carouselApi?.scrollNext()}
        className=" cursor-pointer disabled:cursor-not-allowed disabled:opacity-30"
      >
        <Highlighter padding={10} action="circle" color="#FF9800">
          <ArrowRight size={18} className="text-[#FF9800]" />
        </Highlighter>
      </button>
    </div>
  );
}
