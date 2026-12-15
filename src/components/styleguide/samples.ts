// Sample data for /styleguide/ only. Real copy comes from A4 (bio) and A3 (talks.yaml).
import type { Talk } from '../TalkList.astro';

export const AUTHOR_SAMPLE = {
  name: 'Michael Kaufmann',
  bio: 'Michael helps enterprises change how they build and deliver software, from Git and GitHub to operating models and AI. He is a Microsoft MVP for DevOps and a Microsoft Regional Director.',
  photo: { src: '/images/michael-kaufmann-512.jpg', alt: 'Michael Kaufmann', width: 96, height: 96 },
};

export const TALKS_SAMPLE: Talk[] = [
  {
    date: '2026-11-24',
    event: ".NET Developer Conference '26 (DDC)",
    city: 'Cologne',
    country: 'Germany',
    type: 'talk',
    title: 'Meet Your New Teammates: Wie GitHub Copilot Agents die Softwareentwicklung neu definiert',
    language: 'de',
  },
  {
    date: '2026-06-02',
    event: 'Xebia: AI Is Reshaping Software Delivery',
    city: 'Zurich',
    country: 'Switzerland',
    type: 'keynote',
    title: 'Where Software Delivery Is Heading',
    language: 'en',
  },
  {
    date: '2023-01-25',
    event: 'NDC London',
    city: 'London',
    country: 'United Kingdom',
    type: 'talk',
    title: 'From Application Security to Developer Security – Shift left with GitHub Advanced Security',
    language: 'en',
    video: 'https://www.youtube.com/watch?v=qQScx1IckEc',
    slides: 'https://writeabout.net/wp-content/uploads/2023/01/ndc_appsec_to_devsec.pdf',
  },
  {
    date: '2022-04',
    event: 'NDC Porto',
    city: 'Porto',
    country: 'Portugal',
    type: 'workshop',
    title: 'Deep Dive into Git',
    language: 'en',
  },
  {
    date: '2021-12-07',
    event: 'Microsoft Azure Solution Summit',
    online: true,
    type: 'panel',
    title: 'Panel discussion',
    language: 'de',
  },
];
