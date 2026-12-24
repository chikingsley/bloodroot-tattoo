import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { STUDIO } from "@/data/studio";

const QUESTIONS = [
  {
    answer: [
      "Yes! Every artist at Bloodroot keeps their books open year-round. You can send a request anytime.",
      "Each artist manages their own calendar and schedules directly with clients. Choose your artist, then follow the booking instructions on their profile to share your idea. Available dates vary by artist. Your artist will let you know their next openings and how to confirm your appointment.",
    ],
    id: "books-open",
    question: "Are all artists’ books open, and how do I book a tattoo?",
  },
  {
    answer: [
      "We’re open by appointment only, except during special tattoo flash events.",
    ],
    id: "walk-ins",
    question: "Do you take walk-ins?",
  },
  {
    answer: ["No. All deposits are nonrefundable."],
    id: "deposits",
    question: "Are deposits refundable?",
  },
  {
    answer: [
      "No. Everyone entering the studio must be 18 or older, including guests.",
    ],
    id: "age-policy",
    question: "Can I bring someone under 18?",
  },
  {
    answer: [
      "In the days before your appointment, drink plenty of water and moisturize the area daily with a gentle, fragrance-free lotion. Get a good night’s sleep and eat a full meal before you come in. On the day of your session, wash the area and leave it free of lotion or oils.",
    ],
    id: "preparation",
    question: "How should I prepare for my tattoo appointment?",
  },
  {
    answer: [
      "We recommend bringing a drink and a few snacks for breaks, especially if you’re booked for a longer session. We have a water dispenser at the studio, so feel free to bring a refillable bottle.",
    ],
    id: "what-to-bring",
    question: "What should I bring to my appointment?",
  },
  {
    answer: [
      "Wear something comfortable that gives your artist easy access to the area. For example, shorts work well for a thigh tattoo, and a tank top works well for an upper arm tattoo. Choose clothes you don’t mind getting ink on.",
    ],
    id: "what-to-wear",
    question: "What should I wear to my appointment?",
  },
] as const;

export const FaqPage = () => (
  <section className="mx-auto max-w-3xl px-5 pt-28 pb-16 sm:px-8 sm:pt-36 sm:pb-24">
    <title>{`FAQ | ${STUDIO.name}`}</title>
    <p className="text-xs font-medium tracking-widest text-primary uppercase">
      Booking &amp; studio policies
    </p>
    <h1 className="mt-3 mb-10 font-heading text-4xl font-medium tracking-tight text-balance sm:text-5xl">
      Frequently Asked Questions
    </h1>

    <Accordion
      defaultValue={[QUESTIONS[0].id]}
      hiddenUntilFound
      multiple
      variant="divided"
    >
      {QUESTIONS.map(({ answer, id, question }) => (
        <AccordionItem key={id} value={id}>
          <AccordionTrigger size="lg">{question}</AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground sm:pr-10 sm:text-base">
              {answer.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>

    <div className="mt-8">
      <Button
        nativeButton={false}
        radius="pill"
        render={<Link to="/#artists-section" />}
        size="lg"
      >
        <span>Meet the Artists</span>
        <ArrowRight data-icon="inline-end" />
      </Button>
    </div>
  </section>
);
