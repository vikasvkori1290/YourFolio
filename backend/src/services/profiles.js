import { XMLParser } from 'fast-xml-parser';
import { json } from './http.js';

export async function fetchProfile(platform, handle) {
  let rows = [];
  if (platform === 'GitHub')
    rows = (
      await json('https://api.github.com/users/' + handle + '/repos?sort=updated&per_page=6')
    ).map((x) => [x.name, x.description, x.html_url]);
  if (platform === 'Dev.to')
    rows = (await json('https://dev.to/api/articles?username=' + handle + '&per_page=6')).map(
      (x) => [x.title, x.url],
    );
  if (platform === 'Codeforces') {
    const x = (await json('https://codeforces.com/api/user.info?handles=' + handle)).result[0];
    rows = [[x.rank, x.rating, 'https://codeforces.com/profile/' + handle]];
  }
  if (platform === 'Stack Overflow' && /^\d+$/.test(handle)) {
    const x = (
      await json('https://api.stackexchange.com/2.3/users/' + handle + '?site=stackoverflow')
    ).items[0];
    rows = [[x.display_name, x.reputation + ' reputation', x.link]];
  }
  if (platform === 'Medium') {
    const r = await fetch('https://medium.com/feed/@' + handle, {
      signal: AbortSignal.timeout(9000),
    });
    const items = new XMLParser({ processEntities: false }).parse(await r.text()).rss.channel.item;
    rows = [items]
      .flat()
      .slice(0, 6)
      .map((x) => [x.title, x.link]);
  }
  if (platform === 'Hashnode' || platform === 'LeetCode') {
    const blog = platform === 'Hashnode';
    const data = (
      await json(blog ? 'https://gql.hashnode.com' : 'https://leetcode.com/graphql/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: blog
            ? 'query { publication(host:"' + handle + '"){posts(first:6){edges{node{title url}}}}}'
            : 'query { matchedUser(username:"' +
              handle +
              '"){submitStats{acSubmissionNum{difficulty count}}}}',
        }),
      })
    ).data;
    rows = blog
      ? data.publication.posts.edges.map((x) => [x.node.title, x.node.url])
      : data.matchedUser.submitStats.acSubmissionNum.map((x) => [
          x.difficulty,
          x.count + ' solved',
        ]);
  }
  return rows.map((row) => row.filter(Boolean).join(' · ')).join('\n\n');
}
