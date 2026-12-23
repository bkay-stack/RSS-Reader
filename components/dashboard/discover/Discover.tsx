import Link from "next/link";
import SourceIcon from "@/components/dashboard/SourceIcon";
import { getCategoryDot } from "@/lib/getCategoryColor";
import AddSourceForm from "./AddSourceForm";
import FollowButton from "./FollowButton";
import StarButton from "./StarButton";
import type { Source, SourceTopic } from "./getSources";

type DiscoverProps = {
  topics: SourceTopic[];
  ownTopicNames: string[]; // the topics to offer for a new source
  isGuest: boolean;
};

// Every source in our list, to follow or unfollow one at a time, and a way to add others.
export default function Discover({ topics, ownTopicNames, isGuest }: DiscoverProps) {
  return (
    <section className="w-full">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 sm:px-6 py-3 sm:py-4">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold text-text-primary">
            Discover
          </h1>
          <p className="text-sm text-text-secondary">
            {isGuest
              ? "Follow the sources you want in your feed."
              : "Follow the sources you want in your feed, and star your favourites."}
          </p>
        </div>
        {!isGuest && (
          <Link
            href="/dashboard/settings/topics"
            className="py-2 text-sm font-medium text-accent hover:underline">
            Pick whole topics
          </Link>
        )}
      </header>

      <div className="stagger-in flex flex-col gap-8 p-3 sm:p-6">
        {isGuest ? (
          <p className="text-sm text-text-secondary">
            <Link href="/auth/sign-up" className="font-medium text-accent hover:underline">
              Create an account
            </Link>{" "}
            to star your favourites and add your own sources.
          </p>
        ) : (
          <AddSourceForm topicNames={ownTopicNames} />
        )}

        {topics.map((topic) => (
          <TopicSources key={topic.name} topic={topic} isGuest={isGuest} />
        ))}
      </div>
    </section>
  );
}

type TopicSourcesProps = { topic: SourceTopic; isGuest: boolean };

function TopicSources({ topic: { name, sources }, isGuest }: TopicSourcesProps) {
  const followed = sources.filter((source) => source.isFollowed).length;

  return (
    <section aria-label={name}>
      <h2 className="flex items-center gap-2 font-semibold text-text-primary">
        <span
          aria-hidden="true"
          className={`h-2 w-2 rounded-full ${getCategoryDot(name)}`}
        />
        {name}
        <span className="text-xs font-normal text-text-secondary">
          {followed} of {sources.length} followed
        </span>
      </h2>

      <ul className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-2">
        {sources.map((source) => (
          <SourceCard key={source.feedUrl} source={source} isGuest={isGuest} />
        ))}
      </ul>
    </section>
  );
}

function SourceCard({ source, isGuest }: { source: Source; isGuest: boolean }) {
  return (
    <li className="flex items-start gap-3 rounded-lg border border-border p-3 transition motion-safe:hover:-translate-y-0.5 hover:shadow-md sm:p-4">
      <SourceIcon name={source.name} className="h-8 w-8 rounded text-sm" />

      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-text-primary">
          <a
            href={source.siteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline">
            {source.name}
          </a>
        </h3>
        <p className="mt-1 line-clamp-2 break-words text-sm text-text-secondary">
          {source.description}
        </p>
      </div>

      {source.isFollowed && !isGuest && (
        <StarButton
          feedUrl={source.feedUrl}
          name={source.name}
          isStarred={source.isStarred}
        />
      )}
      <FollowButton
        feedUrl={source.feedUrl}
        name={source.name}
        isFollowed={source.isFollowed}
      />
    </li>
  );
}
