import { Entry, EntryList, EntryMeta, EntryNote } from "@/components/entry-list";
import { Section } from "@/components/section";
import { projects } from "@/content";
import type { PersonalProject } from "@/content/types";

/** The title links to the live project, or to the write-up or source when that is its home. */
function projectHref(project: PersonalProject): string | undefined {
  return project.url ?? project.writeUpUrl ?? project.repoUrl;
}

export function ProjectsSection() {
  return (
    <Section id="projects">
      <h2 className="section-title">Projects</h2>

      <EntryList className="mt-6">
        {projects.map((project) => (
          <Entry
            key={project.id}
            year={project.year}
            title={project.name}
            href={projectHref(project)}
            isSample={project.isSample}
          >
            <EntryNote>{project.blurb}</EntryNote>
            <EntryMeta>{project.stack.join(" · ")}</EntryMeta>
          </Entry>
        ))}
      </EntryList>
    </Section>
  );
}
