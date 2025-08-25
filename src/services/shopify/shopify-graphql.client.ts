import { BaseGraphQLClient, GraphQLResponse } from "../base-graphql.client";

export interface ShopifyGraphQLClientConfig {
    shopDomain: string;
    accessToken: string;
    apiVersion?: string;
    timeout?: number;
    maxRetries?: number;
}

export interface ShopifyMetafieldInput {
    namespace: string;
    key: string;
    value: string;
    type: string;
}

export interface ProductMetafieldCreateInput {
    productId: string;
    metafield: ShopifyMetafieldInput;
}

export interface ProductMetafieldCreateResponse {
    productUpdate: {
        product: {
            id: string;
            metafields: {
                edges: Array<{
                    node: {
                        id: string;
                        namespace: string;
                        key: string;
                        value: string;
                        type: string;
                    };
                }>;
            };
        };
        userErrors: Array<{
            field: string[];
            message: string;
        }>;
    };
}

export class ShopifyGraphQLClient extends BaseGraphQLClient {
    private shopDomain: string;
    private apiVersion: string;

    constructor(config: ShopifyGraphQLClientConfig) {
        const { shopDomain, accessToken, apiVersion = '2025-04', ...baseConfig } = config;

        super({
            endpoint: `https://${shopDomain}/admin/api/${apiVersion}/graphql.json`,
            headers: {
                'X-Shopify-Access-Token': accessToken,
            },
            ...baseConfig,
        });

        this.shopDomain = shopDomain;
        this.apiVersion = apiVersion;
    }

    // Override shouldRetry to handle Shopify-specific cases
    protected async shouldRetry(error: any, attempt: number): Promise<boolean> {
        const baseRetry = await super.shouldRetry(error, attempt);

        if (baseRetry) {
            return true;
        }

        // Shopify-specific retry logic
        if (error.graphQLErrors) {
            // Check for throttling errors
            const hasThrottlingError = error.graphQLErrors.some((gqlError: any) =>
                gqlError.extensions?.code === 'THROTTLED'
            );

            if (hasThrottlingError && attempt < this.maxRetries) {
                return true;
            }
        }

        return false;
    }

    // Shopify-specific method to create product metafield
    async createProductMetafield(
        input: ProductMetafieldCreateInput
    ): Promise<GraphQLResponse<ProductMetafieldCreateResponse>> {
        const mutation = `
      mutation productUpdate($input: ProductInput!) {
        productUpdate(input: $input) {
          product {
            id
            metafields(first: 10) {
              edges {
                node {
                  id
                  namespace
                  key
                  value
                  type
                }
              }
            }
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

        const variables = {
            input: {
                id: input.productId,
                metafields: [
                    {
                        namespace: input.metafield.namespace,
                        key: input.metafield.key,
                        value: input.metafield.value,
                        type: input.metafield.type,
                    },
                ],
            },
        };

        return this.mutation<ProductMetafieldCreateResponse>(
            mutation,
            variables,
            'productUpdate'
        );
    }

    // Utility method to get product by ID
    async getProduct(productId: string): Promise<GraphQLResponse<any>> {
        const query = `
      query getProduct($id: ID!) {
        product(id: $id) {
          id
          title
          handle
          description
          vendor
          productType
          tags
          createdAt
          updatedAt
          status
          metafields(first: 50) {
            edges {
              node {
                id
                namespace
                key
                value
                type
                description
                createdAt
                updatedAt
              }
            }
          }
        }
      }
    `;

        return this.query(query, { id: productId }, 'getProduct');
    }

    // Utility method to create metafield definition
    async createMetafieldDefinition(
        ownerType: string,
        namespace: string,
        key: string,
        type: string,
        name: string,
        description?: string
    ): Promise<GraphQLResponse<any>> {
        const mutation = `
      mutation metafieldDefinitionCreate($definition: MetafieldDefinitionInput!) {
        metafieldDefinitionCreate(definition: $definition) {
          metafieldDefinition {
            id
            name
            namespace
            key
            description
            type {
              name
              category
            }
            ownerType
            visibleToStorefrontApi
            createdAt
            updatedAt
          }
          userErrors {
            field
            message
          }
        }
      }
    `;

        const variables = {
            definition: {
                ownerType,
                namespace,
                key,
                type,
                name,
                description,
            },
        };

        return this.mutation(mutation, variables, 'metafieldDefinitionCreate');
    }

    // Helper method to convert legacy product ID to GraphQL ID
    static toGraphQLId(id: string | number, resource: string = 'Product'): string {
        if (typeof id === 'string' && id.startsWith('gid://shopify/')) {
            return id;
        }
        return `gid://shopify/${resource}/${id}`;
    }

    // Helper method to extract numeric ID from GraphQL ID
    static fromGraphQLId(gid: string): string {
        const matches = gid.match(/\/(\d+)$/);
        return matches ? matches[1] : gid;
    }
}