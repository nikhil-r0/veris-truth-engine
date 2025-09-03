// Updated Evidence.tsx component for new data structure
"use client"
import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Video, ChevronDown, Calendar, Hash, AtSign } from "lucide-react";
import { motion } from "framer-motion";

// --- Interfaces ---
interface MediaItem {
  media_id: string;
  media_type: "IMAGE" | "VIDEO" | "UNKNOWN";
  url: string;
  local_path?: string | null;
  access_url?: string | null;
}

export interface EvidenceItem {
  evidence_id: string;
  investigation_id?: string | null;
  cycle_id?: number | null;
  source_type: string;
  url?: string | null;
  content: string;
  timestamp: string;
  author_id: string;
  media: MediaItem[];
  mentioned_accounts: string[];
  hashtags: string[];
  raw_data?: Record<string, any> | null;
}

// --- Platform Icons ---
const XIcon = () => (
  <svg viewBox="0 0 512 512" fill="currentColor" className="h-5 w-5 text-gray-400">
    <path d="M389.2 48h70.6L305.6 224.2 487 464H345L233.7 318.6 106.5 464H35.8L200.7 275.5 26.8 48H172.4L272.9 180.9 389.2 48zM364.4 421.8h39.1L151.1 88h-42L364.4 421.8z"></path>
  </svg>
);

const InstagramIcon = () => (
  <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" className="h-5 w-5 text-gray-400">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
  </svg>
);

const WebIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-gray-400">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
  </svg>
);

const getSourceIcon = (sourceType: string) => {
  switch (sourceType.toLowerCase()) {
    case 'x':
    case 'twitter':
      return <XIcon />;
    case 'instagram':
      return <InstagramIcon />;
    case 'web_page':
    case 'web':
      return <WebIcon />;
    default:
      return <WebIcon />;
  }
};

// Parse timestamp from various formats
const parseTimestamp = (timestamp: string): Date => {
  try {
    // Handle datetime.datetime format from Python
    if (timestamp.includes('datetime.datetime')) {
      const match = timestamp.match(/datetime\.datetime\(([^)]+)\)/);
      if (match) {
        const [year, month, day, hour, minute, second] = match[1].split(', ').map(Number);
        return new Date(year, month - 1, day, hour, minute, second);
      }
    }
    
    // Handle ISO format
    return new Date(timestamp);
  } catch (error) {
    console.error('Failed to parse timestamp:', timestamp, error);
    return new Date();
  }
};

// Get avatar URL for author
const getAvatarUrl = (authorId: string) => {
  const cleanAuthorId = authorId.replace('@', '');
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanAuthorId)}&background=4f46e5&color=fff&size=40`;
};

const EvidenceCard = ({ evidence }: { evidence: EvidenceItem }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const primaryMedia = evidence.media && evidence.media.length > 0 ? evidence.media[0] : null;
  const excerpt = evidence.content.length > 150 ? `${evidence.content.slice(0, 150)}...` : evidence.content;
  const parsedTimestamp = parseTimestamp(evidence.timestamp);

  // Clean up content - remove quotes and handle escaped characters
  const cleanContent = evidence.content
    .replace(/^["']|["']$/g, '') // Remove surrounding quotes
    .replace(/\\"/g, '"') // Unescape quotes
    .replace(/â€™/g, "'") // Fix encoding issues
    .replace(/â€œ/g, '"')
    .replace(/â€/g, '"');

  // Extract hashtags and mentions from content if arrays are empty
  const extractedHashtags = evidence.hashtags.length > 0 
    ? evidence.hashtags 
    : (cleanContent.match(/#\w+/g) || []);
    
  const extractedMentions = evidence.mentioned_accounts.length > 0
    ? evidence.mentioned_accounts
    : (cleanContent.match(/@\w+/g) || []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      whileHover={{ scale: 1.02, y: -4 }}
      className="w-full max-w-2xl"
    >
      <Card className="rounded-2xl shadow-lg bg-gray-800 border border-gray-700 overflow-hidden text-gray-200">
        {/* --- Media Preview --- */}
        {primaryMedia && primaryMedia.media_type === "IMAGE" && (
          <div className="relative">
            <img
              src={primaryMedia.access_url || primaryMedia.url}
              alt="Evidence media"
              className="w-full h-72 object-contain"
              onError={(e) => {
                // Fallback to a placeholder if image fails to load
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling?.classList.remove('hidden');
              }}
            />
            <div className="hidden w-full h-72 bg-gray-700 items-center justify-center">
              <span className="text-gray-400">Image unavailable</span>
            </div>
            {primaryMedia.local_path && (
              <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
                Archived
              </div>
            )}
          </div>
        )}
        
        {primaryMedia && primaryMedia.media_type === "VIDEO" && (
          <div className="w-full h-72 bg-black flex items-center justify-center relative">
            <Video className="w-16 h-16 text-gray-500" />
            <span className="absolute bottom-4 right-4 bg-black/60 text-white text-xs px-2 py-1 rounded">
              VIDEO
            </span>
          </div>
        )}

        <CardContent className="p-5 space-y-4">
          {/* --- Header with Expand Arrow --- */}
          <div className="flex justify-between items-start cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
            <div className="flex items-center gap-3">
              <Avatar className="w-10 h-10">
                <AvatarImage src={getAvatarUrl(evidence.author_id)} />
                <AvatarFallback className="bg-indigo-600 text-white">
                  {evidence.author_id.replace('@', '').charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-white">{evidence.author_id}</p>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <Calendar size={12} />
                  <span>{parsedTimestamp.toLocaleString()}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 pt-1">
              {getSourceIcon(evidence.source_type)}
              <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
            </div>
          </div>

          {/* --- Content (Excerpt or Full) --- */}
          <div className="text-gray-300 text-base whitespace-pre-wrap">
            {isExpanded ? cleanContent : excerpt}
          </div>

          {/* --- Expanded Section: Hashtags & Mentions --- */}
          {isExpanded && (
            <div className="space-y-3 pt-2">
              {extractedHashtags.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Hash size={14} className="text-gray-400" />
                    <span className="text-xs text-gray-400 font-medium">Hashtags</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {extractedHashtags.map((tag, idx) => (
                      <Badge key={idx} className="bg-indigo-600/20 text-indigo-300 border-none text-xs font-medium">
                        {tag.startsWith('#') ? tag : `#${tag}`}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {extractedMentions.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <AtSign size={14} className="text-gray-400" />
                    <span className="text-xs text-gray-400 font-medium">Mentions</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {extractedMentions.map((mention, idx) => (
                      <Badge key={idx} className="bg-purple-600/20 text-purple-300 border-none text-xs font-medium">
                        {mention}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Evidence metadata */}
              <div className="pt-2 border-t border-gray-700">
                <div className="text-xs text-gray-500 space-y-1">
                  <p>Evidence ID: {evidence.evidence_id}</p>
                  {evidence.cycle_id !== null && (
                    <p>Cycle: {evidence.cycle_id}</p>
                  )}
                  {evidence.media.length > 1 && (
                    <p>Media Items: {evidence.media.length}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* --- Footer --- */}
          <div className="border-t border-gray-700 pt-3 mt-3">
            <a
              href={evidence.url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-blue-400 hover:text-blue-300 transition-colors text-sm font-medium"
            >
              <ExternalLink size={14} />
              View Original Source
            </a>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default EvidenceCard;