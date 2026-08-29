chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get('candidateProfile');
  if (!existing.candidateProfile) {
    await chrome.storage.local.set({
      candidateProfile: {
        fullName: 'Michael Chilaka',
        email: 'chilakamichael001@gmail.com',
        phone: '+2348065429950',
        location: 'Lagos, Nigeria',
        linkedIn: 'https://linkedin.com/in/michael-chilaka/',
        github: 'https://github.com/siccoo/',
        portfolio: ''
      },
      applicationState: { status: 'ready' }
    });
  }
});

chrome.runtime.onMessage.addListener((message) => {
  if (message?.type === 'log') {
    console.debug('[FastApply]', message.message);
  }
});
