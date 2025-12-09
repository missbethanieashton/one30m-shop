import React from 'react';
import { Link } from 'react-router-dom';

const MediaComponent = ({ url, type, alt }) => {
    if (!url) return <div className="w-full h-full bg-gray-800" />;
    if (type === 'video') {
        return <video src={url} autoPlay loop muted playsInline className="w-full h-full object-cover" />;
    }
    return <img src={url} alt={alt} className="w-full h-full object-cover" />;
};

const TextContent = ({ heading, subheading, ctaText, ctaLink }) => (
    <div className="w-full md:w-1/2 flex flex-col justify-center text-center md:text-left py-12 px-8">
        {heading && <h2 className="font-lacquer text-4xl md:text-6xl text-white mb-4">{heading}</h2>}
        {subheading && <p className="font-glacial text-lg md:text-xl text-gray-300 mb-8 max-w-xl mx-auto md:mx-0">{subheading}</p>}
        {ctaText && ctaLink && (
            <Link
                to={ctaLink}
                className="inline-block bg-transparent border border-white text-white font-bold py-3 px-8 text-lg transition-all duration-300 hover:bg-white hover:text-black hover:shadow-[0_0_20px_rgba(255,255,255,0.8)] self-center md:self-start"
            >
                {ctaText}
            </Link>
        )}
    </div>
);

export default function DynamicSectionRenderer({ section }) {
    const { layoutType, heading, subheading, ctaText, ctaLink, mediaUrl, mediaType, backgroundColor } = section;
    const mediaElement = <div className="w-full md:w-1/2 min-h-[60vh]"><MediaComponent url={mediaUrl} type={mediaType} alt={heading} /></div>;
    const textElement = <TextContent heading={heading} subheading={subheading} ctaText={ctaText} ctaLink={ctaLink} />;

    let content;

    switch (layoutType) {
        case 'TEXT_LEFT_MEDIA_RIGHT':
            content = <>{textElement}{mediaElement}</>;
            break;
        case 'MEDIA_LEFT_TEXT_RIGHT':
            content = <>{mediaElement}{textElement}</>;
            break;
        case 'FULL_WIDTH_MEDIA':
            return (
                <div className="w-full h-[70vh]" style={{ backgroundColor }}>
                    <MediaComponent url={mediaUrl} type={mediaType} alt={heading} />
                </div>
            );
        default:
            return null;
    }

    return (
        <div className="w-full" style={{ backgroundColor }}>
            <div className="container mx-auto">
                <div className="flex flex-col md:flex-row items-stretch">
                    {content}
                </div>
            </div>
        </div>
    );
}