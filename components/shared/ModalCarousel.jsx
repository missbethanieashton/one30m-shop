
import React, { useState, useEffect } from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import ModalContentView from './ModalContentView';

export default function ModalCarousel({ slides, initialSlideIndex = 0 }) {
    const [api, setApi] = useState(null);
    const [current, setCurrent] = useState(initialSlideIndex);

    useEffect(() => {
        if (!api) {
            return;
        }

        // Jump to initial slide instantly if it's different from the current state
        if (initialSlideIndex !== current) {
           api.scrollTo(initialSlideIndex, true); 
        }

        const interval = setInterval(() => {
            // Only auto-scroll if the browser window/tab is active
            if (document.hasFocus()) {
               api.scrollNext();
            }
        }, 5000);

        const onSelect = () => {
            setCurrent(api.selectedScrollSnap());
        };

        // Attach the event listener
        api.on("select", onSelect);

        // Cleanup function for useEffect
        return () => {
          clearInterval(interval); // Clear the auto-scroll interval
          api.off("select", onSelect); // Remove the event listener
        };
    }, [api, initialSlideIndex, current]); // Added 'current' to dependencies to ensure initialSlideIndex !== current check works correctly

    return (
        <div>
            <Carousel setApi={setApi} opts={{ loop: true, startIndex: initialSlideIndex }}>
                <CarouselContent>
                    {slides.map((slide, index) => (
                        <CarouselItem key={index}>
                            <ModalContentView
                                title={slide.title}
                                content={slide.content}
                                imageUrl={slide.imageUrl}
                            />
                        </CarouselItem>
                    ))}
                </CarouselContent>
            </Carousel>
            <div className="absolute bottom-8 left-0 right-0 flex items-center justify-center gap-2">
                {slides.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => api?.scrollTo(i)}
                        className={`h-1 w-8 transition-colors ${current === i ? 'bg-white' : 'bg-gray-600'}`}
                        aria-label={`Go to slide ${i + 1}`}
                    />
                ))}
            </div>
        </div>
    );
}
