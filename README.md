# Phillion

doc link: https://docs.google.com/document/d/1wfbiv7sh7MEIE5Ycq432dyrxNBM6B5rruxZUHu1Jdz4/edit?tab=t.0 

A daily Philadelphia + Penn trivia game, inspired by [Krillion](https://krillion.io).
Answer 7 prompts, 25 seconds each. The rarer your correct answer, the higher you
climb up City Hall.

## Run it

```sh
npm start      # serves http://localhost:5173 (uses python3)
npm test       # Node 18+
```

No dependencies and no build step. The VT323 font loads from Google Fonts and
falls back to a system monospace font offline.

## Layout

| File | What it does |
| --- | --- |
| `src/data/prompts.js` | Prompts, accepted answers, and rarity tiers |
| `src/match.js` | Normalizes guesses and forgives typos |
| `src/daily.js` | Picks the day's prompts (Philadelphia time) |
| `src/game.js` | Game rules and timer |
| `src/scoring.js` | Tiers, points, height, share text |
| `src/main.js` | UI |
| `styles.css` | Look and feel |
| `src/art/sprites.js` | Original pixel sprites, written as text |
| `src/art/scene.js` | Animated pixel backdrop and the climb up City Hall |
| `assets/favicon.svg` | Tab icon |

## Add a prompt

Append an object to `PROMPTS` in `src/data/prompts.js`:

```js
{
  id: 'unique-id',
  text: 'Name a ...',
  ignore: ['street'],              // filler words to drop when matching
  answers: [a('Display Name', 'local', 'alias one', 'alias two')],
}
```

Run `npm test` to catch aliases that collide.

## Known limits of this starter

- **Answers ship to the browser**, so players can read them. Move matching to a
  server before adding leaderboards.
- **One attempt per day is only enforced in the browser** (`localStorage`).
- **Only 10 prompts**, so days repeat heavily. A real launch needs a much bigger
  bank, ideally scheduled so prompts don't recur.
- **Rarity tiers are guesses** and answer lists need fact-checking, especially
  ones that change (College Houses, station names).

## Next ideas

- Score rarity from real player answer counts
- Practice mode, archive, and streaks
- Themed packs: Wawa, Quizzo, Spring Fling, the Eagles

Not affiliated with the University of Pennsylvania or Krillion.

## Deployment handoff (AWS ECS)

**Goal:** every push to `main` tests, builds and deploys the app to ECS Fargate.

**Where things stand:** `.github/workflows/ci.yml` runs the tests, builds the Docker
image and publishes it to GitHub's registry. It does not deploy to AWS yet. The
AWS setup below comes first, in the account that will host the app.

### AWS setup (once, in the console)

Use region **us-east-1**, type names exactly, and replace `ACCOUNT_ID` with the AWS
account ID.

1. **ECR:** create a repository named `phillion`.
2. **CloudWatch:** create a log group named `/ecs/phillion`.
3. **IAM → Identity providers:** add an OpenID Connect provider (skip if it's there).
   URL `https://token.actions.githubusercontent.com`, audience `sts.amazonaws.com`.
4. **IAM → Roles:** create `phillionTaskExecutionRole` for *Elastic Container Service
   Task*, with `AmazonECSTaskExecutionRolePolicy`. ECS uses it to run the app.
5. **IAM → Roles:** create `phillionGitHubDeployRole`, which GitHub uses to deploy.
   Choose **Custom trust policy** and paste:

   ```json
   {"Version":"2012-10-17","Statement":[{
     "Effect":"Allow",
     "Principal":{"Federated":"arn:aws:iam::ACCOUNT_ID:oidc-provider/token.actions.githubusercontent.com"},
     "Action":"sts:AssumeRoleWithWebIdentity",
     "Condition":{"StringEquals":{
       "token.actions.githubusercontent.com:aud":"sts.amazonaws.com",
       "token.actions.githubusercontent.com:sub":"repo:elohiya1@196114838/phillion@1477363847:ref:refs/heads/main"}}}]}
   ```

   Then add this **inline policy** to the role:

   ```json
   {"Version":"2012-10-17","Statement":[
     {"Effect":"Allow","Action":"ecr:GetAuthorizationToken","Resource":"*"},
     {"Effect":"Allow","Action":["ecr:BatchCheckLayerAvailability","ecr:BatchGetImage","ecr:InitiateLayerUpload","ecr:UploadLayerPart","ecr:CompleteLayerUpload","ecr:PutImage"],"Resource":"arn:aws:ecr:us-east-1:ACCOUNT_ID:repository/phillion"},
     {"Effect":"Allow","Action":["ecs:DescribeTaskDefinition","ecs:RegisterTaskDefinition"],"Resource":"*"},
     {"Effect":"Allow","Action":["ecs:DescribeServices","ecs:UpdateService"],"Resource":"arn:aws:ecs:us-east-1:ACCOUNT_ID:service/phillion/phillion"},
     {"Effect":"Allow","Action":"iam:PassRole","Resource":"arn:aws:iam::ACCOUNT_ID:role/phillionTaskExecutionRole"}]}
   ```

6. **EC2 → Security Groups:** create `phillion-web` in the default VPC, allowing
   inbound TCP `8080` from `0.0.0.0/0`.
7. **ECS → Clusters:** create `phillion` (Fargate).
8. **ECS → Task definitions:** create `phillion`:
   - Fargate, Linux/X86_64, .25 vCPU, 0.5 GB
   - Execution role `phillionTaskExecutionRole`
   - Container `phillion`, port `8080`
   - Image `ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/phillion:initial` (it doesn't
     exist yet; the first deploy replaces it)
   - Under logging, remove `awslogs-create-group`
9. **ECS → `phillion` cluster → Create service:** name `phillion`, Fargate,
   **desired tasks 0**, security group `phillion-web`, public IP on, no load balancer.

### Hand back

Send the ARN of `phillionGitHubDeployRole`. No passwords or access keys are needed.

### After the handoff

1. Update `ci.yml` to push the image to ECR and deploy it to the ECS service.
2. Push to `main` and check that the workflow passes.
3. In ECS, set the service's desired tasks to `1`.
4. Open `http://<task public IP>:8080`. The IP changes with each deploy.

To stop the app, set desired tasks back to `0`.
