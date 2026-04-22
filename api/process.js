export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    return res.status(200).json({
      status: 'ok',
      service: 'Docker Run Generator API',
      version: '1.0.0',
      endpoints: {
        POST: '/api/process - Generate Docker commands',
        GET: '/api/health - Health check'
      },
      features: [
        'Generate docker run commands',
        'Export to Docker Compose',
        'Validate configuration'
      ]
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { image, name, ports, volumes, env, options } = req.body;

    if (!image) {
      return res.status(400).json({ error: 'Docker image is required' });
    }

    // Generate docker run command
    let command = 'docker run';

    if (options?.detach) command += ' -d';
    if (options?.remove) command += ' --rm';
    if (options?.interactive) command += ' -it';
    if (name) command += ` --name ${name}`;

    if (ports && Array.isArray(ports)) {
      ports.forEach(p => {
        if (p.host && p.container) {
          command += ` -p ${p.host}:${p.container}`;
        }
      });
    }

    if (volumes && Array.isArray(volumes)) {
      volumes.forEach(v => {
        if (v.host && v.container) {
          command += ` -v ${v.host}:${v.container}`;
        }
      });
    }

    if (env && Array.isArray(env)) {
      env.forEach(e => {
        if (e.key && e.value) {
          command += ` -e ${e.key}=${e.value}`;
        }
      });
    }

    command += ` ${image}`;

    // Generate Docker Compose
    const serviceName = name || 'app';
    let compose = `version: '3.8'\nservices:\n  ${serviceName}:\n    image: ${image}`;

    if (name) compose += `\n    container_name: ${name}`;

    if (ports && ports.length > 0) {
      compose += '\n    ports:';
      ports.forEach(p => {
        if (p.host && p.container) {
          compose += `\n      - "${p.host}:${p.container}"`;
        }
      });
    }

    if (volumes && volumes.length > 0) {
      compose += '\n    volumes:';
      volumes.forEach(v => {
        if (v.host && v.container) {
          compose += `\n      - ${v.host}:${v.container}`;
        }
      });
    }

    if (env && env.length > 0) {
      compose += '\n    environment:';
      env.forEach(e => {
        if (e.key && e.value) {
          compose += `\n      ${e.key}: ${e.value}`;
        }
      });
    }

    compose += options?.remove ? '\n    restart: "no"' : '\n    restart: unless-stopped';

    return res.status(200).json({
      success: true,
      command,
      compose,
      config: { image, name, ports, volumes, env, options }
    });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
}
