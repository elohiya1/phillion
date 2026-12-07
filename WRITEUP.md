Project: Phillion -- a Philly + UPenn-themed daily trivia game, inspired by Krillion
HOSTED WEBSITE LINK: http://3.80.34.199:8080 

Quick overview of DevOps topics / tools used: 
- Containerize with Docker and serve using Caddy
- Application deployed to AWS ECS using Fargate, public accessible via hosted link http://3.80.34.199:8080
- Also using Kubernetes, Helm, GitHub Actions for CI for container orchestration, deployment management, and continuous integration as updates are made. (Were initially hoping to do CD as well with Github actions but ran into permissions issues when creating the necessary roles in IAM identity provider etc for Github).

Four concepts used: 
1. Containers & Packaging: Docker, ECR
2. Developer Experience - using kind for Local Kubernetes development 
3. Orchestration & Hosting - ECS / Fargate
4. Deployment and Configuration - Helm charts
5. CI/CD - GitHub Actions to run Automated tests in CI 

1. Containers & Packaging - Docker
  We created a Dockerfile using the caddy:2-alpine base image to copy all of the web app's frontend HTML/CSS/Javascript and assets into the container, plus configure Caddy to serve the website on port 8080, and also used Docker Compose to simplify the process of building and running the container locally. After setting up Docker, we built and published the image to AWS ECR for deployment to ECS. We set up a container called 'phillion' in AWS under ECR, and are currently using the image v0.1.1 for the deployed site. We set our container as immutable to avoid accidentally overwriting existing images. 
  Using Docker enables both reproducibility and portability, as now, anyone can start the same app from any machine using the same Docker image, instead of having to manually install Node.js and configure all the dependencies needed, as well as without having to remember the several commands needed to build and run the app. The Dockerfile defines the exact steps needed to build the application image, ensuring that a given version of the application can reliably be reproduced/rebuilt in exactly the same way every time.

2. Developer Experience / Kubernetes, using kind for Local Kubernetes development + Container Orchestration
  We used Kubernetes locally through Kind to deploy and manage our application, using K8s configuration files to define the deployment and expose it using a Kubernetes service, which helped us to manage application pods more easily instead of having to manually manage individual containers for each. We have 2 pods running for our app. 
  Kubernetes helps with reproducibility since it relies on set configuration files that describe our desired application state and can be reused to recreate our deployment without having to manually reconfigure each time. It also enables much easier and consistent deployment, as it can help by automatically managing the app container and restart the container if failure occurs, in addition to easily scaling the number of running instances. It also helps with observability using commands like 'kubectl get pods/describe pod' to check whether each pod is successfully running or not.

3. Deployment and Configuration - Helm
   
   
