### access_key
* roles: `all`
* description: AWS Access Key Id

### secret_key
* roles: `all`
* description: AWS Secret Access Key

### awskeypair_name
* roles: `all`
* description: AWS Keypair name

### image
* roles: `all`
* description: AWS Image ID (AMI)
* notes: full list available at https://cloud-images.ubuntu.com/locator/ec2/
should select `Version: 16.04 LTS`, `Instance-type: hvm:ebs-ssd`

### region
* roles: `all`
* description: AWS Region

### vpc_subnet_id
* roles: `all`
* description: AWS VPC Subnet ID
* notes: Run: aws ec2 describe-subnets and find "AvailabilityZone". With related "SubnetId": "subnet-XXXXXX"

### NODE_FULLNAME
* roles: `bootnode`, `moc`, `validator`
* description: Node's descriptive name
* notes: Publicly visible in netstats

### NODE_ADMIN_EMAIL
* roles: `bootnode`, `moc`, `validator`
* description: Node owner's email
* notes: Publicly visible in netstats

### NETSTATS_SERVER
* roles: `bootnode`, `moc`, `validator`
* description: URL of netstats server
* notes: Should be provided to users by Master of Ceremony

### NETSTATS_SECRET
* roles: `bootnode`, `moc`, `validator`, `netstats`
* description: Secret code to join netstats
* notes: For `netstats` role this option _sets_ the password of the netstats. Master of Ceremony later provides it to other nodes.

### MINING_KEYFILE
* roles: `validator`
* description: Validator's mining keyfile content (json string)
* notes: _Content_ of the keyfile should be provided, not path to the file

### MINING_ADDRESS
* roles: `validator`
* description: Validator's mining key address
* notes: Hex-encoded address, including `0x` prefix

### MINING_KEYPASS
* roles: `validator`
* description: Validator's mining key password

