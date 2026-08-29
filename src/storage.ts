import type { CandidateProfile, ApplicationState } from "./types";

const defaultProfile: CandidateProfile = {
  fullName: "Michael Chilaka",
  email: "chilakamichael001@gmail.com",
  phone: "+2348065429950",
  location: "Lagos, Nigeria",
  linkedIn: "https://linkedin.com/in/michael-chilaka/",
  github: "https://github.com/siccoo/",
  portfolio: "",
};

export async function getProfile(): Promise<CandidateProfile> {
  const result = await chrome.storage.local.get("candidateProfile");
  return { ...defaultProfile, ...(result.candidateProfile ?? {}) };
}

export async function saveProfile(profile: CandidateProfile): Promise<void> {
  await chrome.storage.local.set({ candidateProfile: profile });
}

export async function getApplicationState(): Promise<ApplicationState> {
  const result = await chrome.storage.local.get("applicationState");
  return (result.applicationState as ApplicationState | undefined) ?? {
    status: "ready",
  };
}

export async function saveApplicationState(
  state: ApplicationState,
): Promise<void> {
  await chrome.storage.local.set({ applicationState: state });
}
