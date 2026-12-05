# Use Ubuntu base and install Go 1.26 manually
FROM mcr.microsoft.com/devcontainers/base:ubuntu-22.04

# Install dependencies
RUN apt-get update && apt-get install -y \
    curl \
    git \
    build-essential \
    gcc \
    make \
    && rm -rf /var/lib/apt/lists/*

# Install Go 1.26
ARG GO_VERSION=1.26.0
RUN curl -fsSL https://go.dev/dl/go${GO_VERSION}.linux-amd64.tar.gz | tar -C /usr/local -xzf - \
    && ln -s /usr/local/go/bin/go /usr/local/bin/go \
    && ln -s /usr/local/go/bin/gofmt /usr/local/bin/gofmt

ENV PATH="/usr/local/go/bin:/home/vscode/go/bin:${PATH}"

# Verify Go installation
RUN go version

# Set up workspace
WORKDIR /workspaces/aegis-guard

# The postCreateCommand will run setup.sh to install gnodev and npm deps