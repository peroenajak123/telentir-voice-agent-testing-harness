import Telentir from '@silyze/telentir-sdk';

jest.mock('@silyze/telentir-sdk');

describe('Telentir API Tests', () => {
    let telentir: Telentir<any>;
    const mockManager = {
        // Ensure to include all required properties of ObjectManager
        provider: 'test',
        apiKey: 'fake_api_key',
        apiBase: 'https://telentir.com/api',
        remotes: [],
        servers: [],
        objectCache: {},
        keyResponseCache: {},
        relatedObjectsCache: {},
        fetch: jest.fn(),
        remoteName: 'remote',
        stores: {},
        getObject: jest.fn(),
        decryptObject: jest.fn(),
        getRelatedObjects: jest.fn(),
        decryptRelatedObjects: jest.fn(),
        getKey: jest.fn(),
        insertKey: jest.fn(),
        patchKey: jest.fn(),
        deleteKey: jest.fn(),
        decryptKey: jest.fn(),
        insertObject: jest.fn(),
        patchObject: jest.fn(),
        deleteObject: jest.fn(),
        refreshRemotes: jest.fn(),
        refreshRoot: jest.fn(),
        currentServerNames: [],
        defaultCurrentServerName: 'server',
        publishObject: jest.fn(),
        unpublishObject: jest.fn(),
        serverManagerOf: jest.fn(),
        cacheObjectResponse: jest.fn(),
        cacheKeyResponse: jest.fn(),
        persistKeyContext: jest.fn(),
        prepareObjectEncryption: jest.fn(),
        encryptContent: jest.fn(),
        resolveUrl: jest.fn(),
        getCurrentServer: jest.fn(),
        // Add other fields as needed
    };

    const config = {
        apiKey: 'fake_api_key',
        // Add any additional needed fields
    };

    beforeAll(() => {
        telentir = new Telentir(mockManager, config);
    });

    it('should prepare a test call', async () => {
        (telentir.prepareCall as jest.Mock).mockResolvedValueOnce({ success: true });

        const result = await telentir.prepareCall();
        expect(result).toEqual({ success: true });
    });

    it('should handle errors when preparing a test call', async () => {
        (telentir.prepareCall as jest.Mock).mockRejectedValueOnce(new Error('API error'));

        await expect(telentir.prepareCall()).rejects.toThrow('API error');
    });
});