import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Header from './sections/Header';
import Hero from './sections/Hero';
import LogoStrip from './sections/LogoStrip';
import Metrics from './sections/Metrics';
import FeatureTabs from './sections/FeatureTabs';
import Platform from './sections/Platform';
import Works, { type VideoPlaylistPayload } from './sections/Works';
import Writing from './sections/Writing';
import About from './sections/About';
import FinalCta from './sections/FinalCta';
import Footer from './sections/Footer';
import { articles, projects } from './content';
import type { VideoItem } from './content';

// 非首屏详情页与视频播放器采用动态拆包按需加载，进一步降低首页首屏 JS 体积
const ProjectDetail = lazy(() => import('./sections/ProjectDetail'));
const ArticleDetail = lazy(() => import('./sections/ArticleDetail'));
const VideoDialog = lazy(() => import('./components/VideoDialog'));

type Route =
  | { kind: 'home' }
  | { kind: 'project'; id: string }
  | { kind: 'article'; slug: string };

function parseRoute(): Route {
  const path = window.location.pathname;
  const projectMatch = path.match(/^\/projects\/([a-z0-9-]+)\/?$/);
  if (projectMatch && projects.some((p) => p.id === projectMatch[1])) {
    return { kind: 'project', id: projectMatch[1] };
  }
  const articleMatch = path.match(/^\/writing\/([a-z0-9-]+)\/?$/);
  if (articleMatch && articles.some((a) => a.slug === articleMatch[1])) {
    return { kind: 'article', slug: articleMatch[1] };
  }
  return { kind: 'home' };
}

function scrollToHash(hash: string) {
  if (!hash || hash === '#') return;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
}

export default function App() {
  const [videoState, setVideoState] = useState<{ items: VideoItem[]; index: number }>({
    items: [],
    index: 0,
  });
  const [route, setRoute] = useState<Route>(() => parseRoute());

  const openSingleVideo = useCallback((item: VideoItem) => {
    setVideoState({ items: [item], index: 0 });
  }, []);

  const openPlaylist = useCallback((payload: VideoPlaylistPayload) => {
    setVideoState({ items: payload.items, index: payload.startIndex });
  }, []);

  const closeVideo = useCallback(() => {
    setVideoState({ items: [], index: 0 });
  }, []);

  const navigate = useCallback((to: string) => {
    window.history.pushState(null, '', to);
    setRoute(parseRoute());
    const hashIndex = to.indexOf('#');
    if (hashIndex >= 0) {
      scrollToHash(to.slice(hashIndex));
    } else {
      window.scrollTo({ top: 0 });
    }
  }, []);

  useEffect(() => {
    const redirected = new URLSearchParams(window.location.search).get('r');
    if (redirected) {
      window.history.replaceState(null, '', redirected);
      setRoute(parseRoute());
      const hashIndex = redirected.indexOf('#');
      if (hashIndex >= 0) {
        scrollToHash(redirected.slice(hashIndex));
      } else {
        window.scrollTo(0, 0);
      }
    } else if (window.location.hash) {
      scrollToHash(window.location.hash);
    }

    const onPop = () => {
      setRoute(parseRoute());
      if (window.location.hash) {
        scrollToHash(window.location.hash);
      } else {
        window.scrollTo(0, 0);
      }
    };

    const onClick = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';

      if (href.startsWith('/projects/') || href.startsWith('/writing/')) {
        event.preventDefault();
        navigate(href);
      } else if (href === '/') {
        event.preventDefault();
        if (window.location.pathname === '/') {
          window.history.pushState(null, '', '/');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          navigate('/');
        }
      } else if (href.startsWith('/#')) {
        event.preventDefault();
        const hash = href.slice(1);
        if (window.location.pathname === '/') {
          window.history.pushState(null, '', href);
          scrollToHash(hash);
        } else {
          navigate(href);
        }
      } else if (href.startsWith('#') && !href.startsWith('#sec-') && window.location.pathname !== '/') {
        event.preventDefault();
        navigate('/' + href);
      }
    };

    window.addEventListener('popstate', onPop);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', onPop);
      document.removeEventListener('click', onClick);
    };
  }, [navigate]);

  const project =
    route.kind === 'project' ? projects.find((item) => item.id === route.id) : undefined;
  const article =
    route.kind === 'article' ? articles.find((item) => item.slug === route.slug) : undefined;

  return (
    <MotionConfig reducedMotion="user">
      <Header routeKind={route.kind} />
      {project ? (
        <main>
          <Suspense fallback={<div className="min-h-screen" />}>
            <ProjectDetail project={project} />
          </Suspense>
        </main>
      ) : article ? (
        <main>
          <Suspense fallback={<div className="min-h-screen" />}>
            <ArticleDetail article={article} />
          </Suspense>
        </main>
      ) : (
        <main>
          <Hero />
          <LogoStrip />
          <Metrics />
          <FeatureTabs openVideo={openSingleVideo} />
          <Platform />
          <Works openPlaylist={openPlaylist} />
          <Writing />
          <About />
          <FinalCta />
        </main>
      )}
      <Footer />
      {videoState.items.length > 0 && (
        <Suspense fallback={null}>
          <VideoDialog
            items={videoState.items}
            activeIndex={videoState.index}
            onChangeIndex={(index) => setVideoState((prev) => ({ ...prev, index }))}
            onClose={closeVideo}
          />
        </Suspense>
      )}
    </MotionConfig>
  );
}
