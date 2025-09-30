import React from 'react';

const Changelog: React.FC<{ content: string }> = ({ content }) => {
    const lines = content.split('\n');

    return (
        <div>
            {lines.map((line, index) => {
                if (line.startsWith('# Changelog')) {
                    return <h1 key={index} className="text-3xl sm:text-4xl font-extrabold text-white mb-6 pb-4 border-b border-gray-700">{line.substring(2)}</h1>;
                }
                if (line.startsWith('## [')) {
                    const match = line.match(/## \[(.*?)\] - (.*)/);
                    if (match) {
                        return (
                            <div key={index} className="mt-8 mb-4">
                                <h2 className="text-2xl font-bold text-indigo-400 flex items-center gap-3 flex-wrap">
                                    <span className="bg-gray-900 px-3 py-1 rounded-md font-mono text-xl text-indigo-300">{match[1]}</span>
                                    <span className="text-gray-500 text-base font-normal">{match[2]}</span>
                                </h2>
                            </div>
                        );
                    }
                }
                if (line.startsWith('### ')) {
                    return <h3 key={index} className="text-xl font-semibold text-gray-200 mt-6 mb-2">{line.substring(4)}</h3>;
                }
                if (line.startsWith('- **')) {
                    const boldEnd = line.indexOf('**', 3);
                    const boldText = line.substring(3, boldEnd);
                    const restText = line.substring(boldEnd + 3);
                    return (
                        <li key={index} className="ml-6 text-gray-400 marker:text-indigo-400 list-disc">
                            <strong className="font-semibold text-gray-300">{boldText}</strong>{restText}
                        </li>
                    );
                }
                 if (line.startsWith('- ')) {
                    return <li key={index} className="ml-6 text-gray-400 marker:text-indigo-400 list-disc">{line.substring(2)}</li>;
                }
                if (line.trim() === '') {
                    return null;
                }
                return null; 
            })}
        </div>
    );
};
export default Changelog;
