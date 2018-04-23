const RAWFILE_NAME = process.env.RAWFILE_NAME || `Playbook-options-ALL.md`;
const OUTFILE_NAME = process.env.OUTFILE_NAME || 'Playbook-options.md';

const DEBUG = process.env.DEBUG || 0;
if (DEBUG) {
    console.debug = (...args) => console.error('!', ...args);
}
else {
    console.debug = () => {};
}

const OPTION_NAME_PREFIX = process.env.OPTION_NAME_PREFIX || '### ';
const OPTION_PROP_PREFIX = process.env.OPTION_PROP_PREFIX || '* ';
const OPTION_PROP_VALSEP = process.env.OPTION_PROP_VALSEP || ': ';
const OPTION_VALUES = {
    roles: (raw_value) => {
        console.debug(`in role, raw_value == ${raw_value}`);
        return raw_value.split(',').map(v => {
            console.debug(`in role, initial v == ${v}`);
            v = v.trim();
            if (v[0] === '`' && v[v.length-1] === '`')
                v = v.substr(1, v.length-2).trim();
            console.debug(`in role, final v == ${v}`);
            return v;
        });
    },
    scope: (raw_value) => {
        console.debug(`in scope, raw_value == ${raw_value}`);
        var v = raw_value.trim()
        if (v[0] == '`' && v[v.length-1] == '`')
            v = v.substr(1,v.length-2).trim();
        console.debug(`in scope, final v == ${v}`);
        return v;
    },
};
const OPTION_PROPERTIES = Object.keys(OPTION_VALUES);

console.debug(`RAWFILE_NAME = "${RAWFILE_NAME}"`);
console.debug(`OUTFILE_NAME = "${OUTFILE_NAME}"`);
console.debug(`OPTION_NAME_PREFIX = "${OPTION_NAME_PREFIX}" (length = ${OPTION_NAME_PREFIX.length})`);
console.debug(`OPTION_PROP_PREFIX = "${OPTION_PROP_PREFIX}" (length = ${OPTION_PROP_PREFIX.length})`);
console.debug(`OPTION_PROP_VALSEP = "${OPTION_PROP_VALSEP}" (length = ${OPTION_PROP_VALSEP.length})`);
console.debug(`OPTION_PROPERTIES = ${JSON.stringify(OPTION_PROPERTIES)}`);

const fs = require('fs');
console.error(`Starting... ${RAWFILE_NAME} => ${OUTFILE_NAME}`);

const rawfile_lines = fs.readFileSync(RAWFILE_NAME, 'utf8').split(/\r?\n/);

var add_mode = null;
var options = {};

console.debug('BEGIN parsing loop');
for (let ln = 0; ln < rawfile_lines.length; ln++) {
    let line = rawfile_lines[ln];
    console.debug(`line == ${line}`);
    if (!line)
        continue;

    if (line.startsWith(OPTION_NAME_PREFIX)) {
        let option_name = line.substr(OPTION_NAME_PREFIX.length).trim();
        console.debug(`settings add_mode = ${option_name}`);
        add_mode = option_name;
        options[option_name] = {
            name: option_name
        };
    }
    else if (add_mode && line.startsWith(OPTION_PROP_PREFIX) && line.includes(OPTION_PROP_VALSEP)) {
        console.debug(`add_mode == ${add_mode}, line looks like OPTION_PROP_PREFIX`);
        let valsep_ind = line.indexOf(OPTION_PROP_VALSEP);
        let prop_name = line.substr(OPTION_PROP_PREFIX.length, valsep_ind-OPTION_PROP_PREFIX.length).trim();
        console.debug(`valsep_ind == ${valsep_ind}, prop_name == ${prop_name}`);
        if (!OPTION_PROPERTIES.includes(prop_name)) {
            continue;
        }

        let prop_val = line.substr(valsep_ind + OPTION_PROP_VALSEP.length).trim();
        console.debug(`prop_val = ${prop_val}`);
        options[add_mode][prop_name] = OPTION_VALUES[prop_name](prop_val);
    }
}
console.debug('END parsing loop');

console.error(`Found following options (${Object.keys(options).length} total):`);
console.error(JSON.stringify(options, null, 4));

// ------------------------
var outfile_content = [];

// mardown link snippet
function ml(title, link) {
    return `[${title}](${link})`;
}

// auto-generated link
function al(title, fname) {
    if (!fname) {
        fname = '';
    }
    else if (!fname.startsWith('http://') && !fname.startsWith('https://')) {
        fname = './' + fname;
    }
    if (fname.endsWith('.md')) {
        fname = fname.substr(0, fname.length-3);
    }
    var link = fname + '#' + title.toLowerCase().replace(/\s+/g, '-');
    return ml(title, link);
}

// sort strings case-independantly
function ci_sort(sa) {
    return sa.sort((s1,s2) => {
        let _s1 = s1.toLowerCase();
        let _s2 = s2.toLowerCase();
        if (_s1 < _s2) {
            return -1;
        }
        else if (_s1 > _s2) {
            return 1;
        }
        else {
            return 0;
        }
    });
}

console.debug('BEGIN output content');
// ----> Table of contents
outfile_content.push(`# Table of contents`);
outfile_content.push(`* ${al('All options at once')}`);
outfile_content.push(`* ${al('ABC list')}`);
outfile_content.push(`* ${al('Grouped by roles')}`);
outfile_content.push(`* ${al('Grouped by scope')}`);
outfile_content.push('');

// ----> All options at once
console.debug('all-options-at-once...');
outfile_content.push(`## All options at once`);
var options_names = ci_sort(Object.keys(options));
for (let ln = 0; ln < rawfile_lines.length; ln++) {
    outfile_content.push(rawfile_lines[ln]);
}
outfile_content.push('');

// ----> ABC list
console.debug('abc-list...');
outfile_content.push(`## ABC list`);
var options_names = ci_sort(Object.keys(options));
for (let name of options_names) {
    outfile_content.push(`* ${al(name)}`);
}
outfile_content.push('');

// ----> Grouped by roles
console.debug('grouped-by-roles...');
outfile_content.push(`## Grouped by roles`);
var roles = {};
for (let name in options) {
    let option = options[name];
    console.debug(`grouped-by-roles, option == ${JSON.stringify(option)}`);
    for (let role of option.roles) {
        roles[role] = roles[role] || [];
        roles[role].push(option.name);
    }
}
console.debug('grouped-by-roles, roles = ' + JSON.stringify(roles));
var roles_names = ci_sort(Object.keys(roles));
for (let role of roles_names) {
    outfile_content.push(`* ${role}`);
    let options_names = ci_sort(roles[role]);
    for (let name of options_names) {
        outfile_content.push(`  - ${al(name)}`);
    }
}
outfile_content.push('');

// ----> Grouped by scope
console.debug('grouped-by-scope...');
outfile_content.push(`## Grouped by scope`);
var scopes = {};
for (let name in options) {
    let option = options[name];
    console.debug(`grouped-by-scope, option == ${JSON.stringify(option)}`);
    let scope = option.scope;
    scopes[scope] = scopes[scope] || [];
    scopes[scope].push(option.name);
}

console.debug('grouped-by-scope, scopes = ' + JSON.stringify(scopes));
var scope_names = ci_sort(Object.keys(scopes));
for (let scope of scope_names) {
    outfile_content.push(`* ${scope}`);
    let options_names = ci_sort(scopes[scope]);
    for (let name of options_names) {
        outfile_content.push(`  - ${al(name)}`);
    }
}
outfile_content.push('');

console.debug('END output content');
outfile_content = outfile_content.join('\n');
console.debug('\n' + outfile_content);
if (DEBUG != 2) {
    fs.writeFileSync(OUTFILE_NAME, outfile_content);
}
