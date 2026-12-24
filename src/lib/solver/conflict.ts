import { ClassSection, TimeSlot } from '@/types/schedule';

export function isSlotConflict(slotA: TimeSlot, slotB: TimeSlot): boolean {
  if (slotA.day !== slotB.day) return false;
  return slotA.startMin < slotB.endMin && slotB.startMin < slotA.endMin;
}

export function isSectionConflict(
  sectionA: ClassSection,
  sectionB: ClassSection
): boolean {
  for (const slotA of sectionA.slots) {
    for (const slotB of sectionB.slots) {
      if (isSlotConflict(slotA, slotB)) {
        return true;
      }
    }
  }
  return false;
}

export function hasConflictWithSelection(
  candidate: ClassSection,
  selectedSections: ClassSection[]
): ClassSection | null {
  for (const existing of selectedSections) {
    if (existing.courseId === candidate.courseId) continue;
    if (isSectionConflict(candidate, existing)) {
      return existing;
    }
  }
  return null;
}