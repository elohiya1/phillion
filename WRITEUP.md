Project: Phillion -- a Philly + UPenn-themed daily trivia game, inspired by Krillion
HOSTED WEBSITE LINK: http://3.80.34.199:8080 

Quick overview of DevOps topics / tools used: 
- Containerize with Docker and serve using Caddy
- Application deployed to AWS ECS using Fargate, public accessible via hosted link http://3.80.34.199:8080
- Also using Kubernetes, Helm, GitHub Actions for CI for container orchestration, deployment management, and continuous integration as updates are made. (Were initially hoping to do CD as well with Github actions but ran into permissions issues when creating the necessary roles in IAM identity provider etc for Github).

Concepts used: 

. Containers & Packaging: Docker, ECR
  + also used this with . Orchestration & Hosting - ECS / Fargate
. Developer Experience - using kind for Local Kubernetes development 
. Deployment and Configuration - Helm charts
. CI/CD - GitHub Actions to run Automated tests in CI 

1. Containers & Packaging - Docker
   
  We created a Dockerfile using the caddy:2-alpine base image to copy all of the web app's frontend HTML/CSS/Javascript and assets into the container, plus configure Caddy to serve the website on port 8080, and also used Docker Compose to simplify the process of building and running the container locally. After setting up Docker, we built and published the image to AWS ECR for deployment to ECS. We set up a container called 'phillion' in AWS under ECR, and are currently using the image v0.1.1 for the deployed site. We set our container as immutable to avoid accidentally overwriting existing images. 
  Using Docker enables both reproducibility and portability, as now, anyone can start the same app from any machine using the same Docker image, instead of having to manually install Node.js and configure all the dependencies needed, as well as without having to remember the several commands needed to build and run the app. The Dockerfile defines the exact steps needed to build the application image, ensuring that a given version of the application can reliably be reproduced/rebuilt in exactly the same way every time.

3. Developer Experience / Kubernetes, using kind for Local Kubernetes development + Container Orchestration

We used Kubernetes locally through Kind to deploy and manage our application, using K8s configuration files to define the deployment and expose it using a Kubernetes service, which helped us to manage application pods more easily instead of having to manually manage individual containers for each. We have 2 pods running for our app. 
  Kubernetes helps with reproducibility since it relies on set configuration files that describe our desired application state and can be reused to recreate our deployment without having to manually reconfigure each time. It also enables much easier and consistent deployment, as it can help by automatically managing the app container and restart the container if failure occurs, in addition to easily scaling the number of running instances. It also helps with observability using commands like 'kubectl get pods/describe pod' to check whether each pod is successfully running or not.

5. Deployment and Configuration - Helm

   We used a Helm chart to describe how phillion should be deployed to kubernetes, organizing all the K8s resources needed into a reusable chart with configurable values that can be changed in one place without having to manually edit each K8s YAML file. This is also helpful since instead of having to manually apply each of multiple kubernetes YAML files and remember the terminal commands to do so every time, with Helm, we can just run a single command to deploy the entire app using "helm install phillion ./helm/phillion". The alternative would be manually managing kubernetes manifests via 'kubectl apply', with no guarantee that we may correctly do it the same way every time, so Helm helps with reproducibility. Since the same Helm chart can be reused across different K8s clusters, it also helps with portability since we can change the configs values as needed without having to change the entire underlying structure/templates.

7. Continuous Integration - GitHub Actions for CI
   
  With GitHub Actions, we can build and push changes to our app's Docker image directly when we push changes to our Github, making updates more efficient and reducing the amount of manual work needed. (While we did try to do CD as well but ran into permission issues with creating the IAM Identity Provider settings needed, even having just CI is still pretty helpful - now only the re-deployment involves a manual step, but actual app changes are automatically integrated). Specifically, we created our GitHub Actions workflow within our project folder in .github/workflows/ci.yml, which runs automatically when code is pushed to the main branch. It has two jobs, 1) Test and 2) Image, which 1) checks the repo, sets up Node.js 22, and runs npm test to verify changes made are safe, and 2) Runs only after the test job has succeeded, builds the Docker image, and publishes it to GitHub Container Registry when code is pushed to main. This helps with reproducibility since it helps clearly define steps needed to test and build our app, making sure the same steps are always executed consistently when we make updates instead of having to do so manually which could sometimes be unreliable. The alternative would be manually running tests and rebuilding Docker images before deploying changes, so this way we reduce the possibility of accidentally forgetting any of those steps and deploying code that has not passed all tests.

5/extra: We also deployed our app using ECS with AWS Fargate. 
We created an ECS cluster, configured a Fargate task definition, and deployed the Docker image as an ECS service which runs the Caddy container and exposes the site through a public IP address on port 8080. at http://3.80.34.199:8080/. 
