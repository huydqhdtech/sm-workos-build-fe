#!/bin/bash

# Function to generate swagger code and clean up unwanted files
generate_swagger_service() {
    local service_name=$1
    local output_dir="./auto/${service_name}-service"
    
    echo "Generating swagger code for ${service_name} service..."
    swagger-codegen generate -i "http://localhost:3000/swagger/${service_name}/swagger.json" \
        -l typescript-axios \
        -o "${output_dir}" \
        --additional-properties=modelPropertyNaming=original
    
    echo "Cleaning up generated files for ${service_name} service..."
    # Remove unwanted generated files
    rm -rf "${output_dir}/.swagger-codegen"
    rm -f "${output_dir}/.gitignore"
    rm -f "${output_dir}/.npmignore"
    rm -f "${output_dir}/.swagger-codegen-ignore"
    rm -f "${output_dir}/git_push.sh"
    rm -f "${output_dir}/README.md"
    rm -f "${output_dir}/tsconfig.json"
    rm -f "${output_dir}/package.json"
    
    echo "Completed processing ${service_name} service"
}

# Generate swagger code for all services
generate_swagger_service "iam"
generate_swagger_service "task"