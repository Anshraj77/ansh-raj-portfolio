'use client'

import { AnimatePresence, LayoutGroup, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { ChevronDown, ChevronUp, RotateCw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { projects } from '@/lib/content'
import { useInteractionPreferences } from './interaction-preferences'
import { ParallaxProjectCard } from './parallax-project-card'
import { ProjectAnimatedVideo } from './project-animated-video'
import { getReelConfig } from '@/lib/project-reel-scenes'

const filters = ['All', 'AI/LLM', 'Machine Learning', 'Full Stack', 'Process/Documentation']
const galleryProjects = projects.map((project) => ({ ...project, caseUrl: `/projects/${project.slug}` }))

export function ProjectGallery() {
  const [activeFilter, setActiveFilter] = useState('All')
  const [activeIndex, setActiveIndex] = useState(0)
  const [scrollImpulse, setScrollImpulse] = useState(0)
  const [isDesktopScroll, setIsDesktopScroll] = useState(false)
  const trackRef = useRef<HTMLDivElement>(null)
  const systemReduce = useReducedMotion()
  const { reduceMotion } = useInteractionPreferences()
  const noMotion = reduceMotion || Boolean(systemReduce)

  const visible = activeFilter === 'All'
    ? galleryProjects
    : galleryProjects.filter((project) => project.tags.includes(activeFilter))

  const safeIndex = Math.min(activeIndex, Math.max(0, visible.length - 1))
  const activeProject = visible[safeIndex] ?? visible[0]

  useEffect(() => {
    const query = window.matchMedia('(min-width: 960px)')
    const update = () => setIsDesktopScroll(query.matches && !noMotion)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [noMotion])

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 88px', 'end end'],
  })

  useEffect(() => {
    // Pre-warm all 7 project reel textures so rotating switches play instantaneously
    galleryProjects.forEach((p) => {
      const cfg = getReelConfig(p.slug)
      const img1 = new window.Image()
      img1.src = cfg.imageSrc
      if (cfg.secondaryImageSrc) {
        const img2 = new window.Image()
        img2.src = cfg.secondaryImageSrc
      }
    })
  }, [])

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (!isDesktopScroll || visible.length <= 1) return
    const quantized = Math.round(latest * 80) / 80
    if (quantized !== scrollImpulse) {
      setScrollImpulse(quantized)
    }
    const next = Math.min(visible.length - 1, Math.max(0, Math.round(latest * (visible.length - 1))))
    if (next !== safeIndex) {
      setActiveIndex(next)
    }
  })

  function selectFilter(nextFilter: string) {
    setActiveFilter(nextFilter)
    setActiveIndex(0)
  }

  function jumpToProject(targetIndex: number) {
    const clamped = Math.min(visible.length - 1, Math.max(0, targetIndex))
    setActiveIndex(clamped)

    if (isDesktopScroll && trackRef.current && visible.length > 1) {
      const rect = trackRef.current.getBoundingClientRect()
      const trackTop = window.scrollY + rect.top - 88
      const scrollable = Math.max(1, trackRef.current.offsetHeight - window.innerHeight + 88)
      const targetY = trackTop + (clamped / (visible.length - 1)) * scrollable
      window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' })
    }
  }

  const stepDeg = 360 / Math.max(1, visible.length)
  const wheelAngle = safeIndex * stepDeg
  const trackHeight = isDesktopScroll && visible.length > 1 ? `${Math.max(210, visible.length * 45)}vh` : undefined

  return (
    <LayoutGroup id="project-gallery">
      <div
        ref={trackRef}
        className="rotating-projects-track"
        style={trackHeight ? { minHeight: trackHeight } : undefined}
        data-scroll-mode={isDesktopScroll ? 'sticky' : 'compact'}
      >
        <div className="rotating-projects-sticky">
          <div className="project-tools">
            <div className="filters" role="group" aria-label="Filter projects by focus area">
              {filters.map((filter) => {
                const isActive = activeFilter === filter
                return (
                  <button type="button" key={filter} className="filter" aria-pressed={isActive} onClick={() => selectFilter(filter)}>
                    {isActive && (
                      <motion.span
                        className="filter-pill"
                        layoutId={noMotion ? undefined : 'project-filter-pill'}
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="filter-label">{filter}</span>
                  </button>
                )
              })}
            </div>
            <div className="wheel-controls">
              <span className="wheel-counter">
                <b>{String(safeIndex + 1).padStart(2, '0')}</b> / {String(visible.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="icon-button"
                aria-label="Previous project"
                disabled={safeIndex === 0}
                onClick={() => jumpToProject(safeIndex - 1)}
              >
                <ChevronUp size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-button"
                aria-label="Next project"
                disabled={safeIndex === visible.length - 1}
                onClick={() => jumpToProject(safeIndex + 1)}
              >
                <ChevronDown size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <p className="sr-only" role="status">
            Showing project {safeIndex + 1} of {visible.length}: {activeProject?.title}
          </p>

          <div className="rotating-stage-grid">
            {/* LEFT: ROTATING ORBITAL PROJECT WHEEL */}
            <div className="wheel-column">
              <div className="orbital-wheel-wrap" aria-label="Rotating project selector">
                <div className="orbital-ring-outer" aria-hidden="true" />
                <div className="orbital-beam" aria-hidden="true" />
                <div className="orbital-center-hub">
                  <RotateCw className="orbital-hub-icon" size={18} aria-hidden="true" />
                  <span>{isDesktopScroll ? 'SCROLL TO ROTATE' : 'TAP TO ROTATE'}</span>
                  <b>{activeProject?.title}</b>
                </div>

                <motion.div
                  className="orbital-rotor"
                  animate={{ rotate: -wheelAngle }}
                  transition={noMotion ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 24, mass: 0.9 }}
                >
                  {visible.map((project, index) => {
                    const angleRad = (index * stepDeg * Math.PI) / 180
                    // Place 0 deg at 3 o'clock (facing the active showcase card on the right)
                    const radiusPct = 37
                    const left = 50 + Math.cos(angleRad) * radiusPct
                    const top = 50 + Math.sin(angleRad) * radiusPct
                    const isActive = index === safeIndex
                    return (
                      <motion.button
                        key={project.slug}
                        type="button"
                        className="orbital-node"
                        data-active={isActive ? 'true' : 'false'}
                        style={{ left: `${left.toFixed(2)}%`, top: `${top.toFixed(2)}%` }}
                        animate={{ rotate: wheelAngle }}
                        transition={noMotion ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 24, mass: 0.9 }}
                        aria-current={isActive ? 'true' : undefined}
                        aria-label={`Select project ${index + 1}: ${project.title}`}
                        data-sound="dial"
                        onClick={() => jumpToProject(index)}
                      >
                        <ProjectAnimatedVideo project={project} variant="thumb" noMotion={noMotion} />
                        <span className="orbital-node-text">
                          <span className="orbital-node-index">{String(index + 1).padStart(2, '0')}</span>
                          <span className="orbital-node-title">{project.title}</span>
                        </span>
                      </motion.button>
                    )
                  })}
                </motion.div>
              </div>

              {/* Quick project pill strip for small screens & direct click */}
              <div className="wheel-mobile-strip" role="tablist" aria-label="Choose project">
                {visible.map((project, index) => {
                  const isActive = index === safeIndex
                  return (
                    <button
                      key={project.slug}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className="wheel-mobile-pill"
                      data-sound="dial"
                      onClick={() => jumpToProject(index)}
                    >
                      <ProjectAnimatedVideo project={project} variant="thumb" noMotion={noMotion} />
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      <b>{project.title}</b>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* RIGHT: ACTIVE 3D HOLOGRAPHIC PARALLAX PROJECT SHOWCASE */}
            <div className="rotating-card-stage">
              <AnimatePresence mode="wait" initial={false}>
                {activeProject && (
                  <ParallaxProjectCard
                    key={activeProject.slug}
                    project={activeProject}
                    index={safeIndex}
                    featured={false}
                    noMotion={noMotion}
                    scrollImpulse={scrollImpulse}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </LayoutGroup>
  )
}
