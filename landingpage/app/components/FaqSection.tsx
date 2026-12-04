"use client";

import { useState } from "react";
import { Star } from "@/app/components/Icons";
import { SectionLabel } from "@/app/components/SectionLabel";
import { FAQS } from "@/app/lib/data";

export function FaqSection() {
  const [openFaqs, setOpenFaqs] = useState<number[]>([]);

  function toggleFaq(index: number) {
    setOpenFaqs((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index],
    );
  }

  return (
    <section id="faq" className="faq-section section-grid section-space">
      <div className="page-width faq-layout">
        <div className="section-heading">
          <SectionLabel color="pink">MASIH PENASARAN?</SectionLabel>
          <h2>
            Tanya dulu.
            <br />
            <span>Nggak apa-apa.</span>
          </h2>
          <p>
            Ini yang sering ditanyakan
            <br />
            sebelum cerita dimulai.
          </p>
          <div className="faq-doodle" aria-hidden="true">
            <span>?</span>
            <span>?</span>
            <Star color="#FFD166" />
          </div>
        </div>
        <div className="faq-list">
          {FAQS.map((faq, i) => {
            const isOpen = openFaqs.includes(i);
            return (
              <article
                className={`faq-item ${isOpen ? "is-open" : ""}`}
                key={faq.question}
              >
                <h3>
                  <button
                    type="button"
                    id={`faq-question-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${i}`}
                    onClick={() => toggleFaq(i)}
                  >
                    <span className="faq-index">0{i + 1}</span>
                    <span>{faq.question}</span>
                    <span className="faq-plus" aria-hidden="true">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-answer-${i}`}
                  role="region"
                  aria-labelledby={`faq-question-${i}`}
                  hidden={!isOpen}
                >
                  <p>{faq.answer}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
